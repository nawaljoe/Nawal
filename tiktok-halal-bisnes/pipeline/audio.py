"""Audio akhir: suara ustaz dibersihkan (rakaman asal sahaja), SFX halus (disintesis), muzik latar minimal.

Guna: python3 -I audio.py <workdir> <timeline.json> <outro.mp4>
Hasil: <workdir>/mix_music.wav, <workdir>/mix_nomusic.wav  (48 kHz stereo, -14 LUFS)
Tiada suara AI, tiada klon suara, tiada sampel pihak ketiga: semua bunyi tambahan dijana dengan numpy.
"""
import json, subprocess, sys, wave
import numpy as np

WD, TLF, OUTRO = sys.argv[1:4]
TL = json.load(open(TLF)); FPS = TL["fps"]; SR = 48000
N = int(TL["total"] / FPS * SR)

def run(cmd): subprocess.run(cmd, check=True)
def rd(p):
    w = wave.open(p); ch = w.getnchannels()
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return a.reshape(-1, ch).T
def wr(p, a):
    a = np.clip(a, -1, 1); w = wave.open(p, "wb"); w.setnchannels(a.shape[0]); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((a.T * 32767).astype(np.int16).tobytes()); w.close()

# ---- 1. bersihkan suara (rakaman asal, tanpa kesan agresif) -------------------------------
# Beep (0.4 s) diambil daripada klip beep pengguna dan dibiarkan seperti asal; ia tidak melalui rantai suara.
b0, b1 = TL["beep"]["f0"] / FPS, TL["beep"]["f1"] / FPS
chain = (
    "highpass=f=90,lowpass=f=15000,"
    "afftdn=nr=14:nf=-38:tn=1,"                      # buang bising bilik / hiss
    "agate=threshold=0.012:ratio=2.2:attack=6:release=180:range=0.25,"   # senyapkan bising antara perkataan
    "equalizer=f=180:t=q:w=1.0:g=-3.0,"               # kurang boominess
    "equalizer=f=400:t=q:w=1.2:g=-1.5,"               # kurang 'kotak'
    "equalizer=f=2800:t=q:w=1.0:g=3.5,"               # kejelasan sebutan
    "equalizer=f=5200:t=q:w=1.2:g=2.5,"               # kehadiran konsonan
    "equalizer=f=9500:t=h:w=1.0:g=1.5,"               # udara
    "deesser=i=0.35:m=0.5:f=0.5,"
    "acompressor=threshold=0.05:ratio=3.6:attack=8:release=140:makeup=5.0,"
    "alimiter=limit=0.9:level=disabled"
)
run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f"{WD}/voice_raw.wav", "-af", chain, "-ar", str(SR),
     "-ac", "1", f"{WD}/voice_clean_all.wav"])
V = rd(f"{WD}/voice_clean_all.wav")[0]
Vraw = rd(f"{WD}/voice_raw.wav")[0]
V = np.pad(V, (0, max(0, N - len(V))))[:N]
Vraw = np.pad(Vraw, (0, max(0, N - len(Vraw))))[:N]
i0, i1 = int(b0 * SR), int(b1 * SR)
V[i0:i1] = Vraw[i0:i1] * 0.9                           # beep asal pengguna, bukan melalui EQ/compressor

# ---- 2. SFX disintesis -----------------------------------------------------------------------
rng = np.random.default_rng(11)
def env(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / r)
def lp(x, fc):  # penapis laluan rendah satu kutub
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def whoosh(dur=0.45, up=True, gain=0.32):
    n = int(dur * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    fc = np.linspace(500, 5200, n) if up else np.linspace(5200, 500, n)
    # tapis sapuan: campuran dua laluan-rendah ber-sweep (cepat, cukup untuk SFX)
    out = np.zeros(n); y1 = 0.0; y2 = 0.0
    for i in range(n):
        a = np.exp(-2 * np.pi * fc[i] / SR)
        y1 = (1 - a) * noise[i] + a * y1; y2 = (1 - a) * y1 + a * y2
        out[i] = y1 - y2
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    out = out / (np.max(np.abs(out)) + 1e-9) * e * gain
    return out
def impact(gain=0.55):
    n = int(0.9 * SR); t = np.arange(n) / SR
    f = 62 * np.exp(-t * 7) + 38
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5)
    click = lp(rng.standard_normal(n), 3500) * np.exp(-t * 55) * 0.5
    air = lp(rng.standard_normal(n), 1800) * np.exp(-t * 3.2) * 0.12
    return (body + click + air) * gain
def tick(gain=0.22):
    n = int(0.06 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) * gain
def chime(gain=0.18):
    n = int(1.1 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1318.5 * t) + 0.5 * np.sin(2 * np.pi * 1975.5 * t)) * np.exp(-t * 3.4) * gain

S = np.zeros(N)
def put(x, t0):
    i = int(t0 * SR)
    if i < 0 or i >= N: return
    m = min(len(x), N - i); S[i:i + m] += x[:m]
put(impact(), TL["hook"]["z1F"] / FPS)                      # hentakan halus pada "zakat" (1)
put(impact(0.45), TL["hook"]["z2F"] / FPS)                  # dan (2)
for s in TL["scenes"]:
    put(whoosh(0.30, True, 0.20 if s["f0"] > TL["block"]["f0"] else 0.32), s["f0"] / FPS - 0.12)   # padam + lukis papan
    put(tick(), s["f0"] / FPS + 0.55)
put(whoosh(0.32, False, 0.22), TL["block"]["f1"] / FPS - 0.28)
put(whoosh(0.35, True, 0.22), TL["card"]["f0"] / FPS - 0.02)   # kad soalan pop-up
put(chime(), TL["end"]["f0"] / FPS + 0.1)

# ---- 3. muzik latar minimal (disintesis; pad korus + denyut sangat halus) -----------------
t = np.arange(N) / SR
def pad(freqs, gain):
    x = np.zeros(N)
    for f in freqs:
        for d in (-0.6, 0.0, 0.7):
            x += np.sin(2 * np.pi * (f + d) * t + rng.uniform(0, 6.28))
    return x * gain / (len(freqs) * 3)
chord_dur = 8.0
M = np.zeros(N)
prog = [[130.8, 196.0, 261.6, 329.6], [110.0, 164.8, 220.0, 329.6], [87.3, 130.8, 174.6, 261.6], [98.0, 146.8, 196.0, 293.7]]
for k in range(int(np.ceil(TL["total"] / FPS / chord_dur))):
    a, b = int(k * chord_dur * SR), min(N, int((k + 1) * chord_dur * SR + 2 * SR))
    seg = pad(prog[k % 4], 1.0)[a:b]
    e = np.minimum(np.arange(len(seg)) / (2 * SR), 1)
    e = e * np.minimum((len(seg) - np.arange(len(seg))) / (2 * SR), 1)
    M[a:b] += seg * e
M = lp(M, 1400) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t))
# rapat: elak muzik semasa beep dan fade-in/out
M *= np.minimum(t / 3.0, 1) * np.minimum((TL["total"] / FPS - t) / 2.5, 1)
M[i0 - int(0.05 * SR):i1 + int(0.05 * SR)] *= 0.0

# audio ducking: muzik turun bila suara bercakap
w = int(0.12 * SR)
venv = np.sqrt(np.convolve(V ** 2, np.ones(w) / w, mode="same"))
venv = np.convolve(venv / (venv.max() + 1e-9), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 1 - 0.72 * np.clip(venv * 3.2, 0, 1)
M = M / (np.abs(M).max() + 1e-9) * 0.12 * duck

def finalize(bed, name):
    L = V + S * 0.9 + bed; R = V + S * 0.9 * 0.92 + bed * 0.97
    # sedikit lebar stereo untuk SFX/muzik, suara kekal tengah
    st = np.stack([L, R])
    wr(f"{WD}/{name}_pre.wav", st)
    run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f"{WD}/{name}_pre.wav",
         "-af", "loudnorm=I=-11.5:TP=-1.0:LRA=6,alimiter=limit=0.9:level=disabled", "-ar", str(SR), f"{WD}/{name}.wav"])
finalize(M, "mix_music")
finalize(np.zeros(N), "mix_nomusic")
print("audio siap")
