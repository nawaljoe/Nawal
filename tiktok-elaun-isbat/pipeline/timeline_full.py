#!/usr/bin/env python3
"""Timeline for the UNCUT Ustaz clip (u2.mp4, 105.8 s): the clip plays start to end, nothing removed.
Graphics, B-roll cut-aways (picture only, speech continues) and SFX are laid on top, timed by Whisper words.
usage: timeline_full.py <edl_out.json> <layout.json> <ustaz_words.json> <timeline.json>"""
import sys, json, re
edl, lay, words, out = sys.argv[1:5]
R = json.load(open(edl))["ranges"]; L = json.load(open(lay)); W = json.load(open(words)); U0 = L["u0"]
def to_out(src, strict=False):
    """source second of the clip -> output second (ranges = clip minus the approved filler cuts)."""
    for r in R:
        if r["src_in"]-1e-6 <= src <= r["src_out"]+1e-6: return round(U0 + r["out_in"] + (src - r["src_in"]), 3)
    if strict: return None
    nxt = [r for r in R if r["src_in"] > src]
    return round(U0 + nxt[0]["out_in"], 3) if nxt else round(U0 + R[-1]["out_out"], 3)

# ---- B-roll cut-aways (src seconds of the clip, file, in-point) ------------------------------------
BROLL = [
 (17.30, 21.58, "IMG_1491", 1.0),   # dewan ujian            <- "namanya elaun galakan menghafaz Al-Quran negeri Johor / Isbat"
 (21.79, 26.54, "IMG_8356", 0.3),   # panel + calon          <- "Isbat nak mengesahkan yang dia dah hafaz"
 (27.80, 30.00, "IMG_8361", 0.2),   # calon membaca          <- "bila nak mengesahkan, dia kena baca"
 (30.00, 33.30, "IMG_8360", 0.9),   # calon membaca          <- "daripada ayat 1 sampai habis"
 (34.00, 39.00, "IMG_8357", 0.0),   # panel menyoal          <- "kita akan soal dia ikut kaedah..."
 (41.20, 45.30, "IMG_8355", 0.0),   # meja pendaftaran       <- "kalau dia mohon baru 10 juzuk"
 (45.30, 49.30, "IMG_8358", 0.6),   # panel + komputer       <- "20 soalan"
 (53.40, 58.80, "IMG_8363", 0.3),   # dewan calon            <- "sekitar 2 minit / 8-9 baris"
 (63.20, 71.50, "IMG_8362", 0.3),   # dewan luas             <- "awal surah, awal maqra', muka surat"
 (75.60, 80.00, "IMG_8359", 0.1),   # calon menunggu         <- "pemohon / yang nak menerima elaun layak"
 (83.20, 88.80, "IMG_1492", 1.0),   # dewan                  <- "dia akan tebuk lah, jarang-jarang"
 (92.90, 97.00, "IMG_8360", 0.0),   # membaca                <- "sebab kita nak random... pastikan memang dah hafaz"
]
# ---- caption wording (Whisper -> corrected by context; low-confidence words are NOT captioned) -------
FIX = {"huruf":"guru","alawan":"elaun","allowan":"elaun","ilang":"elaun","ilham":"elaun","isbah":"Isbat","makrok":"maqra'","maklum":"maqra'",
       "suruh":"surah","semenisinya":"semestinya","quran":"Quran","galakkan":"galakan","hasilnya":"Asalnya","dia namakan":"dinamakan"}
DROP_WINDOWS = [(30.0, 31.15), (33.0, 33.9), (80.9, 81.5), (89.25, 89.5)]   # conflicting / uncertain passes
DROP_WORDS = {"apa"}
GOLD = {"elaun","galakan","menghafaz","isbat","majlis","agama","10","20","2","8","9","minit","baris","random","hafaz","quran","al-quran",
        "menghafazkan","soalan","juzuk","madrasah"}
BREAK_BEFORE = {"ataupun","mungkin","cumanya","cuma","maksudnya","contohnya","contoh","tapi","maka","sebab","kalau","kita"}
def norm(w): return re.sub(r"[^\w'\-]", "", w.lower())
toks = []
for sg in W:
    for w, a, b, p in sg["w"]:
        t = w.strip(); n = norm(t)
        if any(x0 <= a < x1 for x0, x1 in DROP_WINDOWS) or n in DROP_WORDS: continue
        if p < 0.45 and n not in FIX and not t.startswith('-'): continue
        if n == "dia" and a < 0.6: continue                # "Hasilnya dia namakan" -> "Asalnya dinamakan"
        if n == "namakan": t = "dinamakan"
        elif n in FIX: t = FIX[n] if n != "hasilnya" else "Asalnya"
        if t.startswith("-") and toks: toks[-1]["t"] += t; toks[-1]["end"] = to_out(b); continue
        if toks and norm(toks[-1]["t"]) == norm(t) and a - toks[-1]["src"] < 0.6: continue
        if to_out(a+0.01, True) is None: continue          # word lies inside a removed filler
        toks.append({"t": t, "src": a, "at": to_out(a+0.01, True), "end": to_out(b)})
def gold(t): return norm(t) in GOLD
caps, cur = [], []
def flush():
    global cur
    if cur:
        caps.append({"s": round(cur[0]["at"]-0.05, 3), "e": round(cur[-1]["end"]+0.15, 3), "style": "n",
                     "words": [{"t": x["t"].rstrip(",.").strip(), "em": gold(x["t"]), "at": x["at"]} for x in cur]}); cur = []
for tk in toks:
    if cur and (norm(tk["t"]) in BREAK_BEFORE and len(cur) >= 2 or tk["at"]-cur[-1]["end"] > 0.30 or len(cur) >= 5):
        flush()
    cur.append(tk)
flush()
for i in range(len(caps)-1): caps[i]["e"] = round(min(caps[i]["e"], caps[i+1]["s"]-0.01), 3)
for c in caps: c["e"] = round(min(c["e"], U0+L["ustaz"]-0.05), 3)

gfx = {
 "hook": {"s": 0.0, "e": L["hook"]}, "title": {"s": L["hook"], "e": L["u0"]}, "end": {"s": U0+L["ustaz"], "e": L["total"]},
 "lowerThirdMB": {"s": 0.45, "e": 5.2, "name": "YAB Dato' Onn Hafiz bin Ghazi", "role": "Menteri Besar Johor", "unit": "Belanjawan Johor 2027"},
 "lowerThird": {"s": U0+0.35, "e": U0+4.6, "name": "Ustaz Hj Mohd Syazali bin Sarbini",
                "role": "Penolong Pengarah (Pegawai Hal Ehwal Islam)", "unit": "Bahagian Pengurusan Masjid & Surau, JAINJ"},
 "cards": [
   {"kind": "nama",    "s": to_out(17.40), "e": to_out(21.35)},
   {"kind": "isbat",   "s": to_out(22.20), "e": to_out(26.25)},
   {"kind": "kaedah",  "s": to_out(38.30), "e": to_out(41.15)},
   {"kind": "juzuk10", "s": to_out(41.80), "e": to_out(49.25)},
   {"kind": "bacaan",  "s": to_out(53.45), "e": to_out(58.70)},
   {"kind": "random",  "s": to_out(92.95), "e": to_out(96.90)},
 ],
 # keyword chips: each has its own start/end; lists are stacked top-left under the logo
 "chips": [
   {"t": "Tak semestinya masuk madrasah", "s": to_out(5.45), "e": to_out(7.95), "row": 0},
   {"t": "Menghafaz sendiri", "s": to_out(8.0), "e": to_out(12.6), "row": 0},
   {"t": "Dah menghafaz → boleh memohon", "s": to_out(14.9), "e": to_out(17.2), "row": 0},
   {"t": "Awal surah", "s": to_out(64.5), "e": to_out(71.4), "row": 0}, {"t": "Awal maqra'", "s": to_out(66.0), "e": to_out(71.4), "row": 1},
   {"t": "Tengah muka surat", "s": to_out(67.5), "e": to_out(71.4), "row": 2}, {"t": "Hujung muka surat", "s": to_out(69.5), "e": to_out(71.4), "row": 3},
 ],
}
# ---- base pieces: per kept range, B-roll windows clipped to it; contiguous Ustaz runs form one smooth-zoom "scene" ------
pieces = [{"kind": "hook", "out": 0.0, "dur": L["hook"]}, {"kind": "navy", "out": L["hook"], "dur": L["title"]}]
XF = 0.025
for ri, r in enumerate(R):
    a, b = r["src_in"], r["src_out"]; cuts = []
    for (ba, bb, f, ip) in BROLL:
        s0, e0 = max(a, ba), min(b, bb)
        if e0 - s0 > 0.2: cuts.append((s0, e0, f, ip + (s0 - ba)))
    cuts.sort(); t = a; first = len(pieces)
    for (s0, e0, f, ip) in cuts:
        if s0 - t > 0.05: pieces.append({"kind": "ustaz", "out": round(U0 + r["out_in"] + (t - a), 3), "dur": round(s0 - t, 3), "src": t})
        pieces.append({"kind": "broll", "out": round(U0 + r["out_in"] + (s0 - a), 3), "dur": round(e0 - s0, 3), "file": f, "inpoint": round(ip, 3)}); t = e0
    if b - t > 0.02: pieces.append({"kind": "ustaz", "out": round(U0 + r["out_in"] + (t - a), 3), "dur": round(b - t, 3), "src": t})
    if ri < len(R) - 1: pieces[-1]["dur"] = round(pieces[-1]["dur"] - XF, 3)        # audio cross-fade overlap
pieces.append({"kind": "navy", "out": round(U0 + R[-1]["out_out"], 3), "dur": L["end"]})
# smooth-zoom scenes: consecutive Ustaz pieces (no B-roll between) share ONE zoom curve, so a filler cut never resets the zoom
scene, k, i = [], 0, 0
while i < len(pieces):
    if pieces[i]["kind"] == "ustaz":
        j = i; run = []
        while j < len(pieces) and pieces[j]["kind"] == "ustaz": run.append(pieces[j]); j += 1
        total = sum(p["dur"] for p in run); acc = 0.0
        for p in run: p["zoff"] = round(acc, 3); p["zdur"] = round(total, 3); p["dir"] = k % 2; acc += p["dur"]
        k += 1; i = j
    else: i += 1
# ---- sound effects (synthesised in audio.py, no third-party samples) ---------------------------------------
sfx = [{"kind": "impact", "t": 3.60, "v": 0.9}, {"kind": "tick", "t": 5.25}, {"kind": "tick", "t": 5.9},
       {"kind": "impact", "t": L["hook"]+0.35, "v": 0.8}, {"kind": "tick", "t": L["hook"]+0.7}]
for (a, b, f, ip) in BROLL: sfx.append({"kind": "swish", "t": to_out(a)-0.04, "v": 0.7})
for c in gfx["cards"]:
    sfx.append({"kind": "whoosh", "t": c["s"]-0.08, "v": 0.55})
    if c["kind"] == "juzuk10": sfx += [{"kind": "tick", "t": c["s"]+0.1+0.09*i, "v": 0.5} for i in range(8)]
    if c["kind"] == "bacaan": sfx += [{"kind": "tick", "t": c["s"]+0.15}, {"kind": "tick", "t": c["s"]+0.9}]
for c in gfx["chips"]: sfx.append({"kind": "tick", "t": c["s"], "v": 0.7})
sfx.append({"kind": "tick", "t": gfx["lowerThirdMB"]["s"]+0.2, "v": 0.6}); sfx.append({"kind": "tick", "t": gfx["lowerThird"]["s"]+0.2, "v": 0.6})
sfx.append({"kind": "impact", "t": gfx["end"]["s"]+0.25, "v": 0.7})
json.dump({"duration": L["total"], "layout": L, "captions": caps, "gfx": gfx, "pieces": pieces, "sfx": sfx, "words": toks},
          open(out, "w"), indent=1, ensure_ascii=False)
print("captions", len(caps), "pieces", len(pieces), "sfx", len(sfx), "duration", L["total"])
for c in caps: print(f'{c["s"]:7.2f}-{c["e"]:7.2f}', " ".join(w["t"]+("*" if w["em"] else "") for w in c["words"]))
