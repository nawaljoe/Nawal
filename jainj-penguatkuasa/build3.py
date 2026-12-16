"""Versi 4 (tanpa potongan): hook hitam + beep sekali + suara penuh (0-102.8s) + subtitle putih kecil.
Tajuk soalan dan subtitle dipilih ke ruang kosong (tiada kapsyen hijau / tulisan pada gambar).
Guna: python3 build3.py <sumber.mp4> <workdir> <output.mp4>"""
import sys, os, subprocess, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont
src, wd, out = sys.argv[1:4]; os.makedirs(f"{wd}/fr", exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
W, H, SR, FPS = 576, 1024, 44100, 30
F = lambda n, s: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{n}.otf", s)
logo = Image.open(f"{here}/logo_jainj.png").convert("RGBA").resize((W, H), Image.LANCZOS)
HOOK, BEEP, STORY_END, END = (78.12, 81.02), (0.12, 1.00), 102.4, (108.5, 110.0)
intro_len, beep_len = HOOK[1] - HOOK[0], BEEP[1] - BEEP[0]
S0 = intro_len + beep_len
# ---------- buang jeda & filler ("eee") dalam suara pegawai ----------
FILLERS = [(0.42, 0.84), (1.72, 2.68), (13.54, 14.34)]            # "eee" (dikesan dengan Whisper tanpa VAD)
sd = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", "silencedetect=n=-38dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
import re
st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", sd)]; en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", sd)]
CUTS = list(FILLERS) + [(a + 0.05, b - 0.05) for a, b in zip(st, en) if b - a > 0.22 and a < STORY_END]   # tinggal ~0.1s nafas
CUTS = sorted(CUTS); KEEP, p = [], 0.0
for a, b in CUTS:
    if a > p + 0.001: KEEP.append((p, a))
    p = max(p, b)
KEEP.append((p, STORY_END)); KEEP = [(a, b) for a, b in KEEP if b - a >= 0.12]
CUM = [0.0]
for a, b in KEEP: CUM.append(CUM[-1] + b - a)
def ms(t):                                   # masa sumber -> masa baharu (mula elemen)
    for i, (a, b) in enumerate(KEEP):
        if t <= b: return S0 + CUM[i] + max(0.0, t - a)
    return S0 + CUM[-1]
def me(t):                                   # masa sumber -> masa baharu (hujung elemen)
    r = S0
    for i, (a, b) in enumerate(KEEP):
        if t >= b: r = S0 + CUM[i + 1]
        elif t > a: return S0 + CUM[i] + (t - a)
    return r
print("keep", len(KEEP), "segmen; story", round(CUM[-1], 1), "s (asal", STORY_END, "s)")

# ---------- intro hitam (sama seperti v3) ----------
def ease_back(x):
    c1 = 1.70158; c3 = c1 + 1; x = min(max(x, 0), 1); return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def pop(canvas, txt, cy, size, t, t0, weight="Black", fit_w=None):
    if t < t0: return
    k = t - t0; s = 0.45 + 0.55 * ease_back(k / 0.22); a = min(1, k / 0.08); f = F(weight, size)
    while fit_w and ImageDraw.Draw(canvas).textlength(txt, font=f) > fit_w: size -= 2; f = F(weight, size)
    layer = Image.new("RGBA", (W, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    d.text(((W - d.textlength(txt, font=f)) / 2, 60), txt, font=f, fill=(255, 255, 255, int(255 * a)))
    layer = layer.resize((int(W * s), int(200 * s)), Image.LANCZOS)
    canvas.alpha_composite(layer, (int((W - layer.width) / 2), int(cy - layer.height / 2)))
for i in range(int(round(intro_len * FPS))):
    t = i / FPS; c = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    pop(c, "ORANG BESAR", 405, 92, t, 0.10, fit_w=510); pop(c, "ORANG KECIK", 515, 92, t, 0.90, fit_w=510)
    pop(c, "SEMUA KITA TANGKAP", 615, 38, t, 1.62, weight="ExtraBold", fit_w=480)
    c.alpha_composite(logo); c.convert("RGB").save(f"{wd}/fr/{i:04d}.png")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", f"{wd}/fr/%04d.png", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", f"{wd}/intro.mp4"], check=True)

# ---------- peta kawasan sibuk (kapsyen hijau + tulisan/tepi) pada video sumber, 5 fps ----------
RW, RH, RF = 288, 512, 5
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps={RF},scale={RW}:{RH}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, RH, RW, 3).astype(np.int16)
green = (fr[..., 1] > fr[..., 0] + 50) & (fr[..., 1] > fr[..., 2] + 25) & (fr[..., 1] > 80)
gray = fr.mean(3); gx = np.abs(np.diff(gray, axis=2, prepend=gray[..., :1])); gy = np.abs(np.diff(gray, axis=1, prepend=gray[:, :1]))
edge = (np.maximum(gx, gy) > 35)
busy = (green * 3.0 + edge * 1.0)                              # hijau berat; tepi (tulisan) ringan
def band_busy(t0, t1, y0, y1, x0, x1):                         # koordinat 576x1024
    a, b = int(t0 * RF), max(int(t1 * RF) + 1, int(t0 * RF) + 1); b = min(b, len(busy))
    reg = busy[a:b, int(y0 / 2):int(y1 / 2), int(x0 / 2):int(x1 / 2)]
    return float(reg.mean(axis=(1, 2)).max()) if len(reg) else 0.0

# ---------- subtitle (ejaan dibetulkan; masa ikut perkataan) ----------
SUBS = [(0.00, 3.7, "Kita buat tindakan tangkapan,"), (3.98, 6.7, "kita ada juga buat program pencegahan,"),
 (6.80, 10.7, "memberi kesedaran kepada masyarakat"), (10.74, 14.3, "seperti di masjid, surau,"),
 (14.44, 18.3, "di sekolah, di pejabat kerajaan"), (18.34, 21.2, "untuk memberitahu tentang undang-undang."),
 (21.24, 25.1, "Masyarakat dan juga orang awam dapat membantu"), (25.10, 27.9, "penguatkuasa Jabatan Agama Islam"),
 (27.9, 31.7, "dalam membanteras dan mencegah maksiat ini."), (31.88, 35.2, "Masyarakat yang tahu boleh terus membuat aduan"),
 (35.28, 37.1, "ke Jabatan Agama Islam di Ibu Pejabat"), (37.16, 41.9, "07-2076429"),
 (41.95, 44.6, "Pengadu ini kita akan lindungi"), (44.64, 46.7, "dan kita akan rahsiakan."),
 (46.98, 48.9, "Aduan ini ada banyak peringkat,"), (49.0, 50.4, "dia tengok apa aduan."),
 (51.04, 53.4, "Contohnya aduan yang memang tepat,"), (53.52, 55.3, "dia pun ada dalam bilik"),
 (55.48, 57.3, "dan itu boleh menyebabkan"), (57.42, 59.2, "kita boleh mengambil tindakan segera."),
 (59.72, 62.8, "Aplikasi-aplikasi tracker pun kita boleh ajar."), (63.06, 64.7, "Di Johor kita tidak ada masalah"),
 (64.76, 66.6, "untuk pergi mana-mana hotel."), (67.08, 69.7, "Kalau tengok dalam Sabah pun,"),
 (69.74, 72.4, "kita juga ada hotel lima bintang,"), (72.46, 75.8, "ada juga kondominium mewah pun kita masuk."),
 (76.12, 78.15, "Hotel besar, hotel kecil,"), (78.22, 79.7, "orang besar, orang kecil,"), (79.78, 81.1, "semua kita tangkap."),
 (81.14, 84.4, "Dan tidak ada apa-apa halangan bagi penguatkuasa"), (84.58, 88.5, "kerana kita bertindak berdasarkan prosedur kita."),
 (88.82, 92.15, "Kita masuk satu rumah ataupun premis,"), (92.22, 93.7, "kita ada waran."),
 (93.74, 96.7, "Kita boleh masuk kondo yang"), (96.76, 99.3, "mempunyai lift,"), (99.42, 100.6, "mempunyai kad,"),
 (100.6, 102.8, "boleh naik lift pun kita boleh masuk.")]
TITLES = [(0.0, 3.4, "Apa tugas Penguatkuasa JAINJ?"), (31.88, 35.3, "Cara nak buat aduan?"), (51.0, 54.6, "Berapa lama tindakan diambil?")]   # keluar terus, tiada kelewatan

def pill(path, text, size, weight, y, stroke, bg_a, py=10):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    while d.textlength(text, font=F(weight, size)) > W - 70 and size > 21: size -= 1      # muat dalam skrin
    f = F(weight, size); tw = d.textlength(text, font=f); px = 18; x0 = (W - tw) / 2 - px
    d.rounded_rectangle([x0, y, x0 + tw + 2 * px, y + size + 2 * py + 4], 14, fill=(0, 0, 0, bg_a))
    d.text(((W - tw) / 2, y + py), text, font=f, fill="white", stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
    im.save(path)
def width_of(text, size, weight):
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    while d.textlength(text, font=F(weight, size)) > W - 70 and size > 21: size -= 1
    return d.textlength(text, font=F(weight, size)) + 36

# tajuk: pilih jalur paling kosong (jauh dari kapsyen hijau / tulisan), di bawah logo
blank = Image.new("RGBA", (W, H), (0, 0, 0, 0)); blank.save(f"{wd}/blank.png")
items = []                                                      # (mula, tamat, png)  masa sumber
for k, (a0, b0, txt) in enumerate(TITLES):
    wdt = width_of(txt, 26, "SemiBold"); xs = ((W - wdt) / 2, (W + wdt) / 2); dur = 3.4; best = None
    for a in [a0]:                                               # mula tepat pada ayat jawapan
        for y in range(150, 560, 12):                            # atas/tengah sahaja, jauh dari subtitle (bawah)
            sc = band_busy(a, a + dur, y, y + 48, *xs) + (y - 150) / 4000.0 + (a - a0) / 60.0
            if best is None or sc < best[0]: best = (sc, y, a)
    sc, y, a = best; b = a + dur
    tsize, tpy = 26, 10
    if k == 0: y, tsize, tpy = 454, 22, 5          # halaman Sinar: celah kecil antara "Masa membaca" dan ikon kongsi
    print("tajuk", txt, "y =", y, "mula sumber =", round(a, 1), "sibuk =", round(sc, 3))
    pill(f"{wd}/t{k}.png", txt, tsize, "SemiBold", y, 0, 200, tpy); items.append((a, b, f"{wd}/t{k}.png"))
# subtitle: dua kedudukan bawah; pilih yang kurang sibuk (dengan histerisis)
POS = [738, 678]; cur = 0      # di ATAS logo Fared Khalid (logo ~y 800-845)
for k, (a, b, txt) in enumerate(SUBS):
    size = 36 if txt[0].isdigit() else 27; wdt = width_of(txt, size, "Bold"); xs = ((W - wdt) / 2, (W + wdt) / 2)
    sc = [band_busy(a, b, p, p + size + 28, *xs) for p in POS]
    if sc[1 - cur] + 0.02 < sc[cur]: cur = 1 - cur
    pill(f"{wd}/s{k}.png", txt, size, "Bold", POS[cur], 2, 150); items.append((a, b, f"{wd}/s{k}.png"))

# lapisan overlay: senarai konkat (png) untuk satu video RGBA
total = S0 + CUM[-1] + (END[1] - END[0])
ev = sorted([(ms(a), me(b), p) for a, b, p in items])
lines, t = [], 0.0
def put(p, d): lines.append(f"file '{p}'\nduration {d:.4f}")
# banyak elemen boleh bertindih (tajuk + subtitle): lukis ke satu PNG per selang masa
cuts = sorted({0.0, total, *[e[0] for e in ev], *[e[1] for e in ev]})
for i in range(len(cuts) - 1):
    a, b = cuts[i], cuts[i + 1]
    if b - a < 1e-3: continue
    act = [p for s, e, p in ev if s <= a + 1e-6 and e >= b - 1e-6]
    if act:
        comp = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for p in act: comp.alpha_composite(Image.open(p))
        cp = f"{wd}/c{i:04d}.png"; comp.save(cp)
    else: cp = f"{wd}/blank.png"
    put(cp, b - a)
lines.append(f"file '{wd}/blank.png'")
open(f"{wd}/list.txt", "w").write("\n".join(lines))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", f"{wd}/list.txt", "-vf", f"fps={FPS},format=argb", "-c:v", "qtrle", f"{wd}/layer.mov"], check=True)

# ---------- swoosh (perlahan) ----------
rng = np.random.default_rng(7)
def lp(x, a):
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def swoosh(dur=0.5):
    k = int(dur * SR); u = np.linspace(0, 1, k); x = rng.standard_normal(k); a = lp(x, 0.03); b = lp(x, 0.2)
    m = (a * (1 - np.sin(np.pi * u)) + (b - a) * np.sin(np.pi * u) ** 1.5 * 1.4) * np.sin(np.pi * u) ** 2 * (0.4 + 1.2 * u)
    m /= np.abs(m).max(); p = -0.8 + 1.6 * u
    return np.stack([m * np.sqrt((1 - p) / 2) * 1.414, m * np.sqrt((1 + p) / 2) * 1.414], 1)
buf = np.zeros((int(total * SR) + SR, 2))
for s0 in [S0 - 0.05] + [ms(x) - 0.1 for x in (3.65, 7.25, 10.95, 14.3, 89.4, 94.85)]:
    s = swoosh(); i = int(s0 * SR); buf[i:i + len(s)] += s * 0.10
w = wave.open(f"{wd}/sfx.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes()); w.close()

# ---------- pasang ----------
cover = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,fps={FPS},format=yuv420p"
af = f"aformat=sample_rates={SR}:channel_layouts=stereo"
fc = [f"[1:v]{cover}[v0]", f"[0:a]atrim={HOOK[0]}:{HOOK[1]},asetpts=PTS-STARTPTS,afade=t=out:st={intro_len-0.08}:d=0.08,{af}[a0]",
      f"[2:v]trim={BEEP[0]}:{BEEP[1]},setpts=PTS-STARTPTS,{cover}[v1]",
      f"[2:a]atrim={BEEP[0]}:{BEEP[1]},asetpts=PTS-STARTPTS,volume=0.6,afade=t=in:d=0.02,afade=t=out:st={beep_len-0.02}:d=0.02,{af}[a1]",
      ]
for i, (a, b) in enumerate(KEEP):
    n = i + 2; d = b - a; fd = min(0.012, d / 4)
    fc.append(f"[0:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS,{cover}[v{n}]")
    fc.append(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d={fd:.3f},afade=t=out:st={d-fd:.3f}:d={fd:.3f},{af}[a{n}]")
ne = len(KEEP) + 2
fc += [f"[0:v]trim={END[0]}:{END[1]},setpts=PTS-STARTPTS,{cover}[v{ne}]", f"anullsrc=r={SR}:cl=stereo,atrim=0:{END[1]-END[0]}[a{ne}]",
      "".join(f"[v{i}][a{i}]" for i in range(ne + 1)) + f"concat=n={ne+1}:v=1:a=1[vc][ac]",
      "[vc][3:v]overlay=0:0:format=auto[vo]", "[ac][4:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[af]"]
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-i", f"{wd}/intro.mp4", "-i", f"{here}/beep_bars.mp4", "-i", f"{wd}/layer.mov", "-i", f"{wd}/sfx.wav",
                "-filter_complex", ";".join(fc), "-map", "[vo]", "-map", "[af]", "-t", f"{total:.2f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", out], check=True)
print("siap", out, f"{total:.1f}s")
