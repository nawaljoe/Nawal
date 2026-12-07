"""Bina base.mp4 (grade + potongan), voice.wav (suara bersih) dan timeline.json.

Guna:  python3 -I build_base.py <sumber.mp4> <workdir> <assets_dir> <timeline_out.json>

Semua masa dalam EDL ialah saat dalam video sumber. Setiap titik potong disnap ke lembah
tenaga (RMS 10 ms) supaya tiada perkataan terpotong, lalu dibundarkan ke bingkai 30 fps.
Susunan: HOOK -> BEEP (satu sahaja) -> kad soalan atas ustaz diam -> jawapan penuh.
"""
import json, subprocess, sys, wave
import numpy as np

SRC, WD, ASSETS, TL_OUT = sys.argv[1:5]
FPS = 30
SR = 16000

# ---- EDL (saat dalam sumber) -------------------------------------------------------------
HOOKS = [(25.56, 26.50), (26.80, 29.26)]   # "Boleh bayar zakat." + "Haa, bagi orang Islam kan, boleh bayar zakat dekat situ."
IDLE = (0.00, 0.93)            # ustaz diam, bunyi bilik sahaja (kad soalan)
# (mula, tamat) rakaman yang disimpan, mengikut turutan. Jeda panjang dibuang.
KEEP = [  # ("menembusi" tamat ~3.7; selepasnya ialah "aaa" (dibuang). Ekor "-si" dibiar susut sepenuhnya, jeda bunyi bilik 0.14 s, dan "sempadan" dibuka awal supaya "s" tidak terpotong)
    # Setiap potongan disahkan dengan Whisper "verbatim" pada audio akhir (tiada "aa/aaa/emm" tinggal).
    (0.93, 3.74), (4.28, 4.42), (4.50, 7.95),       # Baik, sijil halal ni kelebihannya ialah boleh menembusi [aaa] sempadan ... dekat situ
    (7.98, 9.98), (10.92, 14.80),     # Mungkin ... dah biasa dengan [aaa] pasaran ... premis
    (14.80, 19.62),                   # Maka dengan sijil halal ... meluas lagi
    (19.66, 25.05),                   # Bila dapat pergi ... jualan boleh meningkat
    (25.10, 29.24),                   # Boleh bayar zakat. Haa, bagi orang Islam kan, boleh bayar zakat dekat situ
    (29.70, 32.36), (33.20, 34.50),   # Maka kat situ juga peluang untuk kita [aa] memberikan apa lagi
    (35.34, 35.84), (36.30, 40.93),   # [aa] peluang kerja [aa] kepada anak-anak tempatan ataupun ... projek ataupun
    (41.98, 45.00), (45.40, 46.10),   # [aa apa tu] kerja-kerja kepada orang-orang lain ... disitulah [aa] sasaran untuk
    (46.30, 48.70),                   # [apa] dengan melalui sijil halal ni juga
    (48.80, 70.62), (71.26, 76.80),   # Dan yang penting ... mesyuarat [aa] yang ... orang yang ada
    (79.10, 82.40),                   # [aa apa tu] kewibawaan untuk mengesahkan sijil halal
    (85.62, 94.72),                   # Jadi kami mohon, jangan ragu-ragu lagi. Dapatkan ... perkhidmatan
]
SNAP = 0.03                    # saat, tetingkap carian lembah

def read_wav(p):
    w = wave.open(p)
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return a

A = read_wav(f"{WD}/a16.wav")
hop = SR // 100
rms = np.sqrt(np.convolve(A**2, np.ones(hop) / hop, mode="same"))[::hop]   # 100 Hz

def snap(t, lo=None, hi=None):
    c = int(t * 100); r = int(SNAP * 100)
    a, b = max(0, c - r), min(len(rms) - 1, c + r)
    return (a + int(np.argmin(rms[a:b + 1]))) / 100

def q(t):  # bundar ke bingkai
    return round(t * FPS) / FPS

keep = []
for i, (a, b) in enumerate(KEEP):
    a2 = a if i == 0 else snap(a)
    b2 = snap(b)
    keep.append((q(a2), q(b2)))
hooks = [(q(snap(a)), q(snap(b))) for a, b in HOOKS]

# ---- urutan keluaran ---------------------------------------------------------------------
BEEP_FR = 12
segs = []   # {kind, src0, src1, f0, f1}
f = 0
def add(kind, s0, s1):
    global f
    n = round((s1 - s0) * FPS) if s1 is not None else BEEP_FR
    segs.append(dict(kind=kind, src0=s0, src1=s1, f0=f, f1=f + n)); f += n
for h in hooks: add("hook", *h)
add("beep", None, None)
add("idle", *IDLE)
for a, b in keep: add("talk", a, b)
TOTAL = f

json.dump(dict(fps=FPS, total=TOTAL, segs=segs, hooks=hooks, keep=keep), open(f"{WD}/edl.json", "w"), indent=1)

# ---- video: potong + grade ---------------------------------------------------------------
GRADE = ("scale=1080:1920:flags=lanczos,hqdn3d=1.2:1.2:3:3,"
         "eq=contrast=1.06:brightness=0.035:saturation=1.08:gamma=1.04,"
         "colorbalance=rs=0.02:gs=0.0:bs=-0.03:rm=0.03:gm=0.005:bm=-0.03:rh=0.04:gh=0.015:bh=-0.04,"
         "curves=all='0/0 0.12/0.10 0.5/0.52 0.92/0.95 1/1',"
         "unsharp=5:5:0.45:5:5:0.0,"
         "vignette=PI/6:mode=backward,format=yuv420p")

parts_v, parts_a = [], []
labels = []
for i, s in enumerate(segs):
    if s["kind"] == "beep": continue
    labels.append(i)
fc = []
for k, i in enumerate(labels):
    s = segs[i]; n = s["f1"] - s["f0"]; dur = n / FPS
    fc.append(f"[0:v]trim=start={s['src0']:.4f}:duration={dur:.4f},setpts=PTS-STARTPTS,fps={FPS},trim=end_frame={n}[v{k}]")
    fc.append(f"[0:a]atrim=start={s['src0']:.4f}:duration={dur:.4f},asetpts=PTS-STARTPTS,"
              f"afade=t=in:d=0.012,afade=t=out:st={dur-0.012:.4f}:d=0.012[a{k}]")
# beep klip: 1 beep sahaja (0.22 s -> 0.62 s), diskalakan ke 1080x1920
beep_idx = len(labels)
fc.append(f"[1:v]trim=start=0.20:duration={BEEP_FR/FPS:.4f},setpts=PTS-STARTPTS,"
          f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps={FPS},trim=end_frame={BEEP_FR},format=yuv420p[vb]")
fc.append(f"[1:a]atrim=start=0.20:duration={BEEP_FR/FPS:.4f},asetpts=PTS-STARTPTS,"
          f"afade=t=in:d=0.004,afade=t=out:st={BEEP_FR/FPS-0.01:.4f}:d=0.01,aformat=channel_layouts=mono[ab]")

# gabung ikut urutan: hook, beep, idle, talk...
order_v, order_a = [], []
for i, s in enumerate(segs):
    if s["kind"] == "beep": order_v.append("[vb]"); order_a.append("[ab]")
    else:
        k = labels.index(i)
        if s["kind"] == "talk" or s["kind"] in ("hook", "idle"):
            order_v.append(f"[g{k}]"); order_a.append(f"[m{k}]")
            fc.append(f"[v{k}]{GRADE}[g{k}]")
            fc.append(f"[a{k}]aformat=channel_layouts=mono[m{k}]")
n = len(order_v)
fc.append("".join(f"{v}" for v in order_v) + f"concat=n={n}:v=1:a=0[vout]")
fc.append("".join(order_a) + f"concat=n={n}:v=0:a=1[araw]")

ffbeep = f"{ASSETS}/beep.mp4"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", SRC, "-i", ffbeep,
                "-filter_complex", ";".join(fc), "-map", "[vout]", "-an", "-c:v", "libx264", "-crf", "14",
                "-preset", "medium", "-r", str(FPS), "-pix_fmt", "yuv420p", f"{WD}/base.mp4",
                "-map", "[araw]", "-ar", "48000", "-c:a", "pcm_s16le", f"{WD}/voice_raw.wav"], check=True)
print("base.mp4 + voice_raw.wav siap; jumlah bingkai", TOTAL, "=", TOTAL / FPS, "s")
