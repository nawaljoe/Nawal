"""Versi 3: hook hitam + logo + suara hook, beep sekali, terus cerita (potongan ~58s).
Guna: python3 build2.py <sumber.mp4> <workdir> <output.mp4>"""
import sys, os, subprocess, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont
src, wd, out = sys.argv[1:4]; os.makedirs(f"{wd}/fr", exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
W, H, SR, FPS = 576, 1024, 44100, 30
F = lambda n, s: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{n}.otf", s)
logo = Image.open(f"{here}/logo_jainj.png").convert("RGBA").resize((W, H), Image.LANCZOS)

# ---------- segmen (masa sumber, saat) ----------
HOOK = (78.12, 81.02)                    # "orang besar, orang kecil, semua kita tangkap"
BEEP = (0.12, 1.00)                      # klip beep: ambil beep pertama sahaja
STORY = [(0.0, 3.65), (5.35, 18.40),     # Q1: tangkapan + program kesedaran
         (31.85, 46.50),                 # Q2: buat aduan + nombor
         (51.00, 58.90),                 # Q3: tindakan segera
         (67.00, 81.02)]                 # hotel mewah + ayat hook kali kedua
END = (108.5, 110.0)                     # logo FK, pendek
intro_len = HOOK[1] - HOOK[0]; beep_len = BEEP[1] - BEEP[0]

# ---------- intro hitam: teks pop-up besar + kecil ----------
def ease_back(x):
    c1 = 1.70158; c3 = c1 + 1; x = min(max(x, 0), 1)
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def pop(canvas, txt, cy, size, t, t0, weight="Black", fit_w=None):
    if t < t0: return
    k = t - t0; s = 0.45 + 0.55 * ease_back(k / 0.22); a = min(1, k / 0.08)
    f = F(weight, size)
    while fit_w and ImageDraw.Draw(canvas).textlength(txt, font=f) > fit_w: size -= 2; f = F(weight, size)
    layer = Image.new("RGBA", (W, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    tw = d.textlength(txt, font=f); d.text(((W - tw) / 2, 60), txt, font=f, fill=(255, 255, 255, int(255 * a)))
    layer = layer.resize((int(W * s), int(200 * s)), Image.LANCZOS)
    canvas.alpha_composite(layer, (int((W - layer.width) / 2), int(cy - layer.height / 2)))
n = int(round(intro_len * FPS))
# masa perkataan dalam klip (saat): orang besar 0.10, orang kecil 0.90, semua kita tangkap 1.66
for i in range(n):
    t = i / FPS; c = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    pop(c, "ORANG BESAR", 405, 92, t, 0.10, fit_w=510)
    pop(c, "ORANG KECIK", 515, 92, t, 0.90, fit_w=510)
    pop(c, "SEMUA KITA TANGKAP", 615, 38, t, 1.62, weight="ExtraBold", fit_w=480)
    c.alpha_composite(logo); c.convert("RGB").save(f"{wd}/fr/{i:04d}.png")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", f"{wd}/fr/%04d.png", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", f"{wd}/intro.mp4"], check=True)

# ---------- kad soalan & bar hook kali kedua ----------
def fit(d, txt, name, size, maxw):
    while d.textlength(txt, font=F(name, size)) > maxw: size -= 1
    return F(name, size)
def card(path, q, big=None):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    h = 50 + (88 if big else 0)
    d.rounded_rectangle([22, 145, W - 22, 145 + h], 18, fill=(0, 0, 0, 215)); d.text((44, 160), q, font=F("SemiBold", 24), fill="white")
    if big: d.text((44, 198), big, font=fit(d, big, "Black", 70, W - 90), fill="white")
    im.save(path)
def bar(path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rectangle([0, 145, W, 310], fill=(0, 0, 0, 255))
    for i, l in enumerate(("ORANG BESAR ORANG KECIK", "SEMUA KITA TANGKAP")):
        f = fit(d, l, "ExtraBold", 40, W - 40); d.text(((W - d.textlength(l, font=f)) / 2, 175 + i * 60), l, font=f, fill="white")
    im.save(path)
card(f"{wd}/q1.png", "Apa tugas Penguatkuasa JAINJ?"); card(f"{wd}/q2.png", "Cara nak buat aduan?", "07-2076429")
card(f"{wd}/q3.png", "Berapa lama tindakan diambil?"); bar(f"{wd}/bar.png")

# ---------- garis masa baharu ----------
t = intro_len + beep_len; story_t0 = t; marks = []      # (mula sumber, mula baharu)
for a, b in STORY: marks.append((a, t)); t += b - a
end_t = t; total = t + (END[1] - END[0])
newt = lambda s: next(nt + (s - a) for (a, nt), (_, b) in zip(marks, STORY) if a <= s <= b)
Q1 = (newt(0.5), newt(18.3)); Q2 = (newt(31.95), newt(46.4)); Q3 = (newt(51.1), newt(58.8)); BAR = (newt(78.1), newt(81.0))

# ---------- swoosh (perlahan) pada gambar slide ----------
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
SW = [newt(0.0) - 0.05, newt(7.25) - 0.1, newt(10.95) - 0.1, newt(14.3) - 0.1]
buf = np.zeros((int(total * SR) + SR, 2))
for s0 in SW: s = swoosh(); i = int(s0 * SR); buf[i:i + len(s)] += s * 0.10
w = wave.open(f"{wd}/sfx.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes()); w.close()

# ---------- pasang ----------
vs, au = [], []; inp = ["-i", src, "-i", f"{wd}/intro.mp4", "-i", f"{here}/beep_bars.mp4"]
cover = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,fps={FPS},format=yuv420p"
fc = []; k = 0
def seg(vsrc, a, b, aud_src, fade=0.03, vol=1.0):
    global k
    fc.append(f"[{vsrc}:v]trim={a}:{b},setpts=PTS-STARTPTS,{cover}[v{k}]")
    fc.append(f"[{aud_src}:a]atrim={a if aud_src!=1 else a}:{b},asetpts=PTS-STARTPTS,volume={vol},afade=t=in:d={fade},afade=t=out:st={b-a-fade}:d={fade},aformat=sample_rates={SR}:channel_layouts=stereo[a{k}]"); k += 1
# intro: gambar dari intro.mp4, suara hook dari sumber
fc.append(f"[1:v]{cover}[v0]"); fc.append(f"[0:a]atrim={HOOK[0]}:{HOOK[1]},asetpts=PTS-STARTPTS,afade=t=out:st={intro_len-0.08}:d=0.08,aformat=sample_rates={SR}:channel_layouts=stereo[a0]"); k = 1
seg(2, BEEP[0], BEEP[1], 2, fade=0.02, vol=0.6)
for a, b in STORY: seg(0, a, b, 0)
fc.append(f"[0:v]trim={END[0]}:{END[1]},setpts=PTS-STARTPTS,{cover}[v{k}]"); fc.append(f"anullsrc=r={SR}:cl=stereo,atrim=0:{END[1]-END[0]}[a{k}]"); k += 1
cat = "".join(f"[v{i}][a{i}]" for i in range(k))
fc.append(f"{cat}concat=n={k}:v=1:a=1[vc][ac]")
ov = [("q1", Q1), ("q2", Q2), ("q3", Q3), ("bar", BAR)]; cur = "vc"
for j, (nm, (a, b)) in enumerate(ov):
    inp += ["-loop", "1", "-i", f"{wd}/{nm}.png"]; fc.append(f"[{cur}][{3+j}:v]overlay=0:0:enable='between(t,{a:.2f},{b:.2f})'[o{j}]"); cur = f"o{j}"
inp += ["-i", f"{wd}/sfx.wav"]
fc.append(f"[ac][7:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[af]")
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fc), "-map", f"[{cur}]", "-map", "[af]", "-t", f"{total:.2f}",
                "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", out], check=True)
print("siap", out, f"{total:.1f}s")
