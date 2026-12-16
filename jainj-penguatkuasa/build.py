"""JAINJ Penguatkuasa: tambah hook, jawapan ringkas (3 soalan), nombor aduan & bunyi swoosh pada video sumber.
Guna: python3 build.py <sumber.mp4> <workdir> <output.mp4>"""
import sys, subprocess, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont
src, wd, out = sys.argv[1:4]
import os; os.makedirs(wd, exist_ok=True)
W, H, SR = 576, 1024, 44100
F = lambda n, s: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{n}.otf", s)

def fit(draw, txt, name, size, maxw):
    while draw.textlength(txt, font=F(name, size)) > maxw: size -= 1
    return F(name, size)

def wrap(draw, txt, font, maxw):
    lines, cur = [], ""
    for w in txt.split():
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]

def hook(path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, 145, W, 310], fill=(0, 0, 0, 255))
    l1, l2 = "ORANG BESAR ORANG KECIK", "SEMUA KITA TANGKAP"
    f = fit(d, l1, "Black" if False else "ExtraBold", 40, W - 40)
    for i, l in enumerate((l1, l2)):
        w = d.textlength(l, font=f); d.text(((W - w) / 2, 175 + i * 60), l, font=f, fill="white")
    im.save(path)

def card(path, q, big=None):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    fq, fb = F("SemiBold", 24), F("Black", 70)
    h = 50 + (88 if big else 0)
    d.rounded_rectangle([22, 145, W - 22, 145 + h], 18, fill=(0, 0, 0, 215))
    d.text((44, 160), q, font=fq, fill="white")
    if big:
        f = fit(d, big, "Black", 70, W - 90); d.text((44, 198), big, font=f, fill="white")
    im.save(path)

hook(f"{wd}/hook.png")
card(f"{wd}/q1.png", "Apa tugas Penguatkuasa JAINJ?")
card(f"{wd}/q2.png", "Cara nak buat aduan?", big="07-2076429")
card(f"{wd}/q3.png", "Berapa lama tindakan diambil?")

# swoosh: bunyi udara, ditapis, pan kiri -> kanan
rng = np.random.default_rng(7)
def lp(x, a):
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def swoosh(dur=0.5):
    n = int(dur * SR); u = np.linspace(0, 1, n); x = rng.standard_normal(n)
    # kecerahan naik kemudian turun: campur dua tapis
    a = lp(x, 0.03); b = lp(x, 0.2)
    band = a * (1 - np.sin(np.pi * u)) + (b - a) * np.sin(np.pi * u) ** 1.5 * 1.4
    m = band * np.sin(np.pi * u) ** 2 * (0.4 + 1.2 * u)
    m /= np.abs(m).max(); p = -0.8 + 1.6 * u
    return np.stack([m * np.sqrt((1 - p) / 2) * 1.414, m * np.sqrt((1 + p) / 2) * 1.414], 1)
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]))
TIMES = [0.05, 3.65, 7.25, 10.95, 14.25, 89.4, 94.85]       # masa gambar slide masuk
buf = np.zeros((int(dur * SR) + SR, 2))
for t in TIMES:
    s = swoosh(); i = int(t * SR); buf[i:i + len(s)] += s * 0.18
w = wave.open(f"{wd}/sfx.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes()); w.close()

fc = ("[0:v][1:v]overlay=0:0:enable='between(t,0,3.8)'[a];"
      "[a][2:v]overlay=0:0:enable='between(t,4.2,20.4)'[b];"
      "[b][3:v]overlay=0:0:enable='between(t,31.9,46.9)'[c];"
      "[c][4:v]overlay=0:0:enable='between(t,50.9,59.4)'[v];"
      "[0:a][5:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]")
cmd = ["ffmpeg", "-y", "-v", "error", "-i", src]
for n in ("hook", "q1", "q2", "q3"): cmd += ["-loop", "1", "-i", f"{wd}/{n}.png"]
cmd += ["-i", f"{wd}/sfx.wav", "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-t", str(dur),
        "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", out]
subprocess.run(cmd, check=True); print("siap", out)
