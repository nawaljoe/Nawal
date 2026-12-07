"""timeline.json untuk Remotion: peta masa sumber -> bingkai keluaran, subtitle, babak whiteboard, zum.

Guna: python3 -I timeline.py <edl.json> <verbatim_words.json> <timeline_out.json>
"""
import json, re, sys

EDL, WORDS, OUT = sys.argv[1:4]
edl = json.load(open(EDL)); W = json.load(open(WORDS))
FPS = edl["fps"]; TOTAL = edl["total"]; segs = edl["segs"]

def to_frame(t, kinds=("talk", "idle"), side="after"):
    """masa sumber -> bingkai keluaran. Jika t jatuh dalam potongan yang dibuang, ambil bingkai terdekat."""
    best = None
    for s in segs:
        if s["kind"] not in kinds: continue
        if s["src0"] <= t < s["src1"]:
            return s["f0"] + round((t - s["src0"]) * FPS)
    cand = [s for s in segs if s["kind"] == "talk"]
    after = [s for s in cand if s["src0"] >= t]
    before = [s for s in cand if s["src1"] <= t]
    if side == "after" and after: return after[0]["f0"]
    if before: return before[-1]["f1"]
    return after[0]["f0"]

def in_kept(t):
    return any(s["kind"] == "talk" and s["src0"] - 0.08 <= t < s["src1"] for s in segs)

# ---- subtitle -------------------------------------------------------------------------
FIX = {"pejilat": "sijil", "petikai": "pertikai", "tercema": "tercemar", "jatuh": "Jabatan"}
HL = {"sijil", "halal", "pasaran", "pelanggan", "jualan", "zakat", "pengesahan", "kerja"}
SKIP = {"aa", "aaa", "haa", "mungkin_x"}
toks = []
i = 0
while i < len(W):
    w = W[i]; raw = w["w"].strip(); low = re.sub(r"[^\w\-]", "", raw).lower()
    s = w["s"]; e = w["e"]; punct = raw[-1] if raw and raw[-1] in ",.?!" else ""
    nxt = W[i + 1] if i + 1 < len(W) else None
    if s >= 94.70 or s < 0.9:
        i += 1; continue
    if low in ("aa", "aaa"): i += 1; continue
    if low == "haa" and not (26.0 < s < 27.5):
        i += 1; continue
    if low == "dua" and nxt and re.sub(r"\W", "", nxt["w"]).lower() == "alam":   # "dua alam" = jualan
        toks.append(dict(t="jualan", s=s, e=nxt["e"], p="")); i += 2; continue
    if low == "syubu" and nxt:                                                   # "syubu hati" = syubhah
        toks.append(dict(t="syubhah", s=s, e=nxt["e"], p=re.sub(r"[^,.?]", "", nxt["w"]))); i += 2; continue
    if low in ("tuan", "-tuan", "perempuan") and 8.0 < s < 9.5: i += 1; continue   # tidak pasti, ditinggalkan
    if low == "dipengusikan":
        toks.append(dict(t="dipengerusikan", s=s, e=e, p="")); i += 1; continue         # disahkan pengguna
    if s in (29.02, 29.1) and low in ("di", "situ"): i += 1; continue               # halusinasi Whisper
    if low == "apa" and s in (33.9, 46.12):
        if s == 46.12: i += 1; continue
    if low == "tu" and 41.0 < s < 42.1: i += 1; continue
    if low == "apa" and 41.0 < s < 42.1: i += 1; continue
    if low == "tu" and 77 < s < 78.2: i += 1; continue
    if low == "apa" and 77 < s < 78.2: i += 1; continue
    if not in_kept(s): i += 1; continue
    txt = FIX.get(low, re.sub(r"[,.?!]", "", raw).strip())
    if low == "ha" : txt = "Ha"
    if low == "lah" and toks:
        toks[-1]["t"] += "lah"; toks[-1]["e"] = e; toks[-1]["p"] = punct; i += 1; continue
    if txt.startswith("-") and toks:
        toks[-1]["t"] += txt; toks[-1]["e"] = e; toks[-1]["p"] = punct; i += 1; continue
    toks.append(dict(t=txt, s=s, e=e, p=punct)); i += 1
# "Haa" -> "Ha"
for t in toks:
    if t["t"].lower() == "haa": t["t"] = "Ha"

cues, cur = [], []
def flush():
    global cur
    if cur: cues.append(cur); cur = []
for k, t in enumerate(toks):
    cur.append(t)
    chars = sum(len(x["t"]) + 1 for x in cur)
    gap = (toks[k + 1]["s"] - t["e"]) if k + 1 < len(toks) else 9
    if t["p"] in (".", "?") or chars > 40 or (t["p"] == "," and chars > 24) or gap > 0.9 or not in_kept(toks[k + 1]["s"] if k + 1 < len(toks) else 0):
        flush()
flush()

out_cues = []
for c in cues:
    f0 = to_frame(c[0]["s"]); f1 = to_frame(c[-1]["e"] - 0.02, side="before")
    f0 = max(0, f0 - 1)
    parts = []
    for j, t in enumerate(c):
        low = t["t"].lower()
        prev = c[j - 1]["t"].lower() if j else ""
        hl = 1 if low in HL else 0
        if low == "halal" and prev != "sijil": hl = 0
        if low == "kerja" and prev != "peluang": hl = 0
        parts.append([t["t"] + ("?" if t["p"] == "?" else "") + (" " if j < len(c) - 1 else ""), hl])
    out_cues.append(dict(f0=f0, f1=f1 + 3, parts=parts))
for a, b in zip(out_cues, out_cues[1:]):
    if b["f0"] - a["f1"] < 8: a["f1"] = max(a["f1"] - 0, b["f0"] - 1)
    if a["f1"] > b["f0"]: a["f1"] = b["f0"]
out_cues = [c for c in out_cues if c["f1"] - c["f0"] >= 6]

# ---- babak whiteboard (masa sumber) ---------------------------------------------------
# berturutan tanpa muka ustaz: muka hanya di awal (hook/kad/pengenalan) dan di hujung (penutup)
BOUNDS = [("P", 7.98), ("A", 14.80), ("B", 19.66), ("C", 25.10), ("D", 29.70), ("Q", 41.98), ("E", 48.80), ("F", 63.00)]
END_FACE = 85.62
scenes = []
for k, (sid, a) in enumerate(BOUNDS):
    b = BOUNDS[k + 1][1] if k + 1 < len(BOUNDS) else END_FACE
    scenes.append(dict(id=sid, f0=to_frame(a), f1=to_frame(b)))
block = dict(f0=scenes[0]["f0"], f1=scenes[-1]["f1"])
# jeda panjang ustaz sebelum ayat/frasa baharu (dikesan daripada tenaga audio): papan disembunyikan, video ustaz disorot
PAUSES = []   # pengguna mahu animasi penuh tanpa selingan muka ustaz di tengah
beats = []
for a, b in PAUSES:
    f0 = to_frame(a + 0.06); f1 = to_frame(b - 0.06, side="before")
    if f1 - f0 >= 12 and block["f0"] < f0 < block["f1"]: beats.append(dict(f0=f0, f1=f1))

# ---- hook, beep, kad, penutup --------------------------------------------------------
H1 = segs[0]; H2 = segs[1]; BP = segs[2]; ID = segs[3]
hook = dict(f0=H1["f0"], f1=H2["f1"], z1F=H1["f0"] + round((26.05 - H1["src0"]) * FPS) - 2, p2F=H2["f0"],
            z2F=H2["f0"] + round((28.36 - H2["src0"]) * FPS) - 2)
beep = dict(f0=BP["f0"], f1=BP["f1"])
card = dict(f0=ID["f0"], f1=ID["f0"] + 50)
name = dict(f0=card["f1"] + 4, f1=block["f0"] - 4)
end_f0 = to_frame(89.70)
end = dict(f0=end_f0, f1=TOTAL)

# ---- zum -------------------------------------------------------------------------------
shots = []
shots.append(dict(f0=0, f1=hook["p2F"], s0=1.08, s1=1.14, oy=26))
shots.append(dict(f0=hook["p2F"], f1=hook["f1"], s0=1.11, s1=1.16, oy=26))
shots.append(dict(f0=card["f0"], f1=card["f0"] + 30, s0=1.0, s1=1.03, oy=30))
bounds = {card["f0"] + 30}
for s in scenes: bounds |= {s["f0"], s["f1"]}
bounds |= {end["f0"], TOTAL}
t = card["f0"] + 30
pat = [(1.00, 1.045, 30), (1.07, 1.095, 26), (1.02, 1.06, 28), (1.075, 1.045, 27)]
k = 0
scene_ranges = [(s["f0"], s["f1"]) for s in scenes]
cur = card["f0"] + 30
edges = sorted({cur, TOTAL} | {x for r in scene_ranges for x in r} | {end["f0"]})
for a, b in zip(edges, edges[1:]):
    if a < cur: continue
    in_scene = any(r0 <= a and b <= r1 for r0, r1 in scene_ranges)
    if in_scene:
        shots.append(dict(f0=a, f1=b, s0=1.03, s1=1.03, oy=28)); continue
    # bahagi segmen panjang kepada syot ~5 s
    n = max(1, round((b - a) / 150))
    step = (b - a) / n
    for j in range(n):
        s0, s1, oy = pat[k % len(pat)]; k += 1
        shots.append(dict(f0=round(a + j * step), f1=round(a + (j + 1) * step), s0=s0, s1=s1, oy=oy))

json.dump(dict(fps=FPS, total=TOTAL, hook=hook, beep=beep, card=card, name=name, end=end, scenes=scenes, block=block, beats=beats, cues=out_cues, shots=shots),
          open(OUT, "w"), ensure_ascii=False, indent=1)
print("beats:", beats); print("cues:", len(out_cues), "scenes:", [(s["id"], s["f0"], s["f1"]) for s in scenes])
for c in out_cues: print(c["f0"], c["f1"], "".join(p[0] if not p[1] else f"*{p[0].strip()}* " for p in c["parts"]))

# ---- SRT (tanpa outro) ------------------------------------------------------------------
def ts(f):
    ms = round(f / FPS * 1000); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
with open(OUT.replace(".json", ".srt"), "w") as fh:
    fh.write(f"1\n{ts(hook['f0'])} --> {ts(hook['p2F'])}\nBoleh bayar zakat.\n\n2\n{ts(hook['p2F'])} --> {ts(hook['f1'])}\nHa, bagi orang Islam kan, boleh bayar zakat dekat situ.\n\n")
    for n, c in enumerate(out_cues, 3):
        fh.write(f"{n}\n{ts(c['f0'])} --> {ts(c['f1'])}\n{''.join(p[0] for p in c['parts']).strip()}\n\n")
