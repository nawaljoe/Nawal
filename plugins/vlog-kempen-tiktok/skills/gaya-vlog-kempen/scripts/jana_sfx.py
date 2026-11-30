#!/usr/bin/env python3
"""Jana pek SFX asli (tiada hak cipta) ke assets/sfx/*.wav. Guna: python3 jana_sfx.py [folder]"""
import sys, os, wave, numpy as np
SR = 44100; rng = np.random.default_rng(7)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "assets", "sfx")
os.makedirs(out, exist_ok=True)
def t(d): return np.arange(int(SR * d)) / SR
def env(x, a=0.003, r=None):
    n = len(x); e = np.ones(n); na = int(a * SR); e[:na] = np.linspace(0, 1, na)
    if r: nr = int(r * SR); e[-nr:] *= np.linspace(1, 0, nr)
    return x * e
def lp(x, k):  # penapis laluan rendah ringkas
    return np.convolve(x, np.ones(k) / k, mode="same")
def save(n, x, g=0.9):
    x = x / (np.abs(x).max() + 1e-9) * g
    w = wave.open(os.path.join(out, n + ".wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close(); print("sfx:", n)
# pop — pop-in label/kapsyen (sapuan sinus pendek menurun)
x = t(.12); f = 900 * np.exp(-x * 18) + 250; save("pop", env(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 30), .001), .8)
# whoosh — peralihan ke sisip meme (bunyi angin, kecerahan menaik lalu turun)
x = t(.45); n = rng.standard_normal(len(x)); b = lp(n, 40) - lp(n, 400)
save("whoosh", env(b * np.sin(np.pi * x / .45) ** 1.5, .01, .1), .7)
# boom — hentaman dramatik/hook (sinus rendah menurun + hentakan bunyi)
x = t(.9); f = 90 * np.exp(-x * 3) + 38; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 4.5)
s += 0.4 * lp(rng.standard_normal(len(x)), 12) * np.exp(-x * 25); save("boom", env(s, .002, .05), .95)
# ding — loceng/semak (separa harmonik tidak sama)
x = t(1.0); s = sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, a, d in ((1318, 1, 4), (2637, .5, 6), (3951, .25, 9)))
save("ding", env(s, .001), .7)
# scratch — 'record scratch' untuk jeda lucu (bunyi gesel + sapuan)
x = t(.5); f = 1800 - 1500 * (x / .5) ** .6; s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3 + lp(rng.standard_normal(len(x)), 3) * .6
save("scratch", env(s, .005, .08) * np.exp(-x * 2), .7)
# tik — tik/klik kecil untuk kapsyen berturutan
x = t(.04); save("tik", env(lp(rng.standard_normal(len(x)), 3) * np.exp(-x * 120), .0005), .5)
# sad — nada turun 'aduh' (ketawa/kecewa)
x = t(1.1); f = 392 * (1 - .35 * (x / 1.1) ** 1.3); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + .3 * np.sin(2 * np.pi * 6 * x))
save("sedih", env(s, .02, .3), .6)
