"""Jana SFX + muzik latar (sintetik, bebas royalti) untuk video BKJ.
Guna:  python3 scripts/buat_audio.py   ->  public/bkj/sfx/*.wav + public/bkj/bgm.wav
"""
import wave, numpy as np
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "bkj"
(OUT / "sfx").mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR


def save(path, x):
    x = np.asarray(x)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = x / max(1e-9, np.abs(x).max()) * 0.92
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def lp(x, fc):  # one-pole lowpass
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x):
        s = (1 - a) * v + a * s; y[i] = s
    return y


def lp_var(x, fcs):
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x):
        a = np.exp(-2 * np.pi * fcs[i] / SR); s = (1 - a) * v + a * s; y[i] = s
    return y


def env(n, a, r):
    e = np.ones(n); na = int(a * SR); e[:na] = np.linspace(0, 1, max(na, 1)); e[na:] = np.exp(-np.linspace(0, r, n - na)); return e


def verb(x, t=0.35, mix=0.25):
    ir = rng.normal(size=int(SR * t)) * np.exp(-np.linspace(0, 7, int(SR * t)))
    ir = lp(ir, 3500)
    w = np.convolve(x, ir)[: len(x) + len(ir)]
    w = w / max(1e-9, np.abs(w).max()) * np.abs(x).max()
    x = np.pad(x, (0, len(w) - len(x)))
    return x * (1 - mix) + w * mix


# ---- SFX ----
def whoosh():
    d = 0.7; t = T(d); n = rng.normal(size=len(t))
    fc = 300 + 5200 * np.sin(np.pi * t / d) ** 2
    y = lp_var(n, fc) * np.sin(np.pi * t / d) ** 1.6
    L = y; R = np.roll(y, 40)
    return np.stack([L, R], 1)

def pop():
    t = T(0.18); f = 900 * np.exp(-t * 18) + 280
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 22)

def click():
    t = T(0.09)
    return (np.sin(2 * np.pi * 2400 * t) * 0.6 + rng.normal(size=len(t)) * 0.3) * env(len(t), 0.0005, 60)

def impact():
    t = T(1.0); f = 95 * np.exp(-t * 4) + 42
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 5)
    tail = lp(rng.normal(size=len(t)), 900) * env(len(t), 0.002, 9) * 0.35
    return verb(body + tail, 0.5, 0.2)

def hit():  # cinematic hit lembut
    t = T(1.6); f = 70 * np.exp(-t * 2.5) + 36
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.006, 3.2)
    air = lp(rng.normal(size=len(t)), 2500) * env(len(t), 0.003, 5) * 0.5
    shimmer = (np.sin(2 * np.pi * 660 * t) + np.sin(2 * np.pi * 990 * t)) * env(len(t), 0.01, 3) * 0.08
    return verb(body + air + shimmer, 0.9, 0.35)

def riser():
    d = 2.2; t = T(d); n = rng.normal(size=len(t))
    y = lp_var(n, 250 + 7000 * (t / d) ** 2) * (t / d) ** 1.8
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2.2 * 0.35
    y = (y * 0.8 + tone); y[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
    return y

def sparkle():
    d = 1.1; y = np.zeros(int(SR * d))
    for i, f in enumerate([2093, 2637, 3136, 3951, 5274]):
        s = int(i * 0.07 * SR); t = T(d - i * 0.07)
        y[s:] += np.sin(2 * np.pi * f * t) * env(len(t), 0.002, 7) * (0.7 ** i)
    return verb(y, 0.6, 0.3)

def tick():  # kiraan nombor
    t = T(0.04); return np.sin(2 * np.pi * 1800 * t) * env(len(t), 0.0005, 80) * 0.5

for name, fn in dict(whoosh=whoosh, pop=pop, click=click, impact=impact, hit=hit, riser=riser, sparkle=sparkle, tick=tick).items():
    save(OUT / "sfx" / f"{name}.wav", fn())
print("SFX siap")

# ---- BGM (instrumental moden, 108 BPM, D mayor, ~208s) ----
BPM = 108; beat = 60 / BPM; DUR = 208
n = int(SR * DUR); mix = np.zeros((n, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [(50, [62, 66, 69]), (57, [61, 64, 69]), (59, [62, 66, 71]), (55, [62, 67, 71])]  # D, A, Bm, G
bar = 4 * beat

def add(x, start, pan=0.0, g=1.0):
    s = int(start * SR)
    if s >= n: return
    e = min(n, s + len(x)); x = x[: e - s] * g
    mix[s:e, 0] += x * (1 - max(0, pan)); mix[s:e, 1] += x * (1 + min(0, pan))

def pad(notes, d):
    t = T(d); y = np.zeros(len(t))
    for m in notes:
        for det in (-0.004, 0.0, 0.004):
            f = hz(m) * (1 + det)
            y += (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t))
    y = lp(y, 1800) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.6)
    return y / 9

def pluck(m, d=0.5):
    t = T(d); f = hz(m)
    y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sin(6 * np.pi * f * t)) * env(len(t), 0.003, 9)
    return lp(y, 4200) * 0.5

def kick():
    t = T(0.35); f = 120 * np.exp(-t * 28) + 48
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 11)

def hat():
    t = T(0.06); return (rng.normal(size=len(t)) - lp(rng.normal(size=len(t)), 6000)) * env(len(t), 0.0005, 55) * 0.5

for b in range(int(DUR / bar) + 1):
    t0 = b * bar; root, ch = prog[b % 4]
    intensity = 0.55 if t0 < 8 else 1.0
    add(pad(ch + [root + 12], bar + 0.4), t0, g=0.9 * intensity)
    bass = np.sin(2 * np.pi * hz(root) * T(bar)) * np.minimum(1, (bar - T(bar)) / 0.1) * 0.55
    add(bass, t0, g=0.8)
    arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12 + 12, ch[2] + 12, ch[1] + 12, ch[0] + 12 + 12, ch[1] + 12]
    for i, m in enumerate(arp):
        add(pluck(m), t0 + i * beat / 2, pan=(-0.5 if i % 2 else 0.5), g=0.55 * intensity)
    if t0 >= 4:
        for k in range(4): add(kick(), t0 + k * beat, g=0.55)
        for k in range(8): add(hat(), t0 + k * beat / 2 + beat / 4, pan=0.3, g=0.35)

mix = np.stack([lp(mix[:, 0], 9000), lp(mix[:, 1], 9000)], 1)
f = np.ones(n); fi = int(2 * SR); fo = int(4 * SR); f[:fi] = np.linspace(0, 1, fi); f[-fo:] = np.linspace(1, 0, fo)
mix *= f[:, None]
save(OUT / "bgm.wav", mix)  # kemudian: ffmpeg -i bgm.wav -q:a 3 bgm.mp3 && rm bgm.wav
print("BGM siap")
