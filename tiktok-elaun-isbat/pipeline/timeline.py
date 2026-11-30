#!/usr/bin/env python3
"""Single source of truth -> timeline.json (captions, graphics, b-roll windows, base pieces).
All times written in SOURCE seconds of 1130.mp4 and mapped to output time through the EDL.
usage: timeline.py <edl_out.json> <layout.json> <ustaz_words.json> <timeline.json>"""
import sys, json, re
edl, lay, words, out = sys.argv[1:5]
R = json.load(open(edl))["ranges"]; L = json.load(open(lay)); W = json.load(open(words))
U0 = L["u0"]

def to_out(src, strict=False):
    for r in R:
        if r["src_in"]-1e-6 <= src <= r["src_out"]+1e-6: return U0 + r["out_in"] + (src - r["src_in"])
    if strict: return None
    nxt = [r for r in R if r["src_in"] > src]
    return (U0 + nxt[0]["out_in"]) if nxt else None

# ---- B-roll cut-aways: (src_start, src_end, file, in-point seconds) ------------------------------
BROLL = [
 (22.40, 26.10, "IMG_8356", 0.6),   # panel + calon   <- "Isbat nak mengesahkan yang dia dah hafaz"
 (27.60, 29.80, "IMG_8360", 0.8),   # calon membaca   <- "dia kena baca"
 (35.35, 40.40, "IMG_8357", 0.0),   # panel menyoal   <- "kita akan soal dia ikut kaedah..."
 (42.30, 46.00, "IMG_8355", 0.0),   # meja pendaftaran <- "kalau dia mohon baru 10 juzuk"
 (46.00, 49.70, "IMG_8358", 0.5),   # panel + komputer <- "20 soalan"
 (54.95, 60.35, "IMG_8363", 0.3),   # dewan calon     <- "sekitar 2 minit / 8-9 baris"
 (64.50, 73.62, "IMG_8362", 0.3),   # dewan luas      <- "awal surah, awal maqra', muka surat"
 (78.20, 83.00, "IMG_8359", 0.2),   # calon menunggu  <- "sama ada pemohon ini... layak"
 (86.60, 94.37, "IMG_1492", 1.0),   # dewan           <- "satu juzuk dua soalan"
 (98.00, 102.30, "IMG_1491", 1.0),  # dewan           <- "nak tanya tengah-tengah"
 (116.20, 118.45, "IMG_8361", 0.4), # membaca         <- "pastikan memang dah hafaz"
]
# ---- caption wording fixes (Whisper -> confirmed by user / context) -------------------------------
FIX = {"ilang":"elaun","ilham":"elaun","ilaun":"elaun","isbah":"Isbat","madin":"Majlis","suruh":"surah","makrok":"maqra'","kebijakan":"kebijaksanaan",
       "hafal":"hafaz","menghafal":"menghafaz"}
DROP = {"sebuah"}                       # uncertain word, 0.2 s -> not captioned
GOLD = {"elaun","galakan","menghafaz","isbat","majlis","agama","10","20","2","8","9","minit","baris","random",
        "hafaz","quran","menghafazkan","dua","empat","soalan","juzuk"}
# words only gold in these contexts
def norm(w): return re.sub(r"[^\w']", "", w.lower())

toks = []
for s in W:
    for w, a, b, p in s["w"]:
        t = w.strip(); n = norm(t)
        if n in DROP: continue
        t = FIX.get(n, t) if n in FIX else t
        if n in FIX: t = FIX[n] if t.islower() or not w.strip()[0].isupper() else FIX[n].capitalize()
        if t == "Isbat" or t == "isbat": t = "Isbat"
        o_a = to_out(a+0.01, True); 
        if o_a is None: continue
        o_b = to_out(min(b, 1e9)) or (o_a + (b-a))
        if t.startswith("-") and toks: toks[-1]["t"] += t; toks[-1]["end"] = round(o_b or toks[-1]["end"], 3); continue
        if toks and norm(toks[-1]["t"]) == n and a - toks[-1]["src"] < 0.6: continue   # stutter "untuk untuk"
        toks.append({"t": t, "src": a, "at": round(o_a, 3), "end": round(o_b, 3)})

# gold only for the main numbers / topic words
BREAK_BEFORE = {"ataupun","mungkin","cumanya","maksudnya","contohnya","tapi","maka","sebab"}
def is_gold(t): return norm(t) in GOLD
caps, cur = [], []
def flush():
    global cur
    if not cur: return
    caps.append({"s": round(cur[0]["at"]-0.05, 3), "e": round(cur[-1]["end"]+0.15, 3), "style": "n",
                 "words": [{"t": x["t"].rstrip(",.").strip(), "em": is_gold(x["t"]), "at": x["at"]} for x in cur]})
    cur = []
for k, tk in enumerate(toks):
    if cur and (norm(tk["t"]) in BREAK_BEFORE and len(cur) >= 2 or tk["at"] - cur[-1]["end"] > 0.30 or len(cur) >= 5 or cur[-1]["t"].endswith((",",".")) and len(cur) >= 3):
        flush()
    cur.append(tk)
flush()
# captions never overlap: clamp end to next start
for i in range(len(caps)-1): caps[i]["e"] = round(min(caps[i]["e"], caps[i+1]["s"]-0.01), 3)
for c in caps: c["e"] = round(min(c["e"], L["u0"]+L["ustaz"]-0.08), 3)

# hook (Menteri Besar) captions: from MB transcript (verified vs slide: "RM5.9 JUTA / INSENTIF GALAKAN MENGHAFAZ AL-QURAN (ISBAT)")
hook = [("Insentif galakan", 0.00, 1.30, 0), ("menghafaz Al-Quran", 1.30, 2.85, 1), ("RM5.9 juta", 2.85, 6.0, 1)]
hcaps = []
for t, a, b, em in hook:
    ws = t.split(" ")
    hcaps.append({"s": a, "e": b, "style": "n", "hook": True,
                  "words": [{"t": x, "em": (x.startswith("RM") or x == "juta" or x=="Al-Quran"), "at": round(a + i*(b-a)/max(len(ws),1)*0.5, 3)} for i, x in enumerate(ws)]})

def win(a, b): return [to_out(a+1e-3), to_out(b-1e-3)]
gfx = {
 "hook": {"s": 0.0, "e": L["hook"]},
 "title": {"s": L["hook"], "e": L["u0"]},
 "end": {"s": L["u0"]+L["ustaz"], "e": L["total"]},
 "lowerThirdMB": {"s": 0.45, "e": 5.2, "name": "YAB Dato' Onn Hafiz bin Ghazi", "role": "Menteri Besar Johor", "unit": "Belanjawan Johor 2027"},
 "lowerThird": {"s": U0+0.35, "e": U0+4.6, "name": "Ustaz Hj Mohd Syazali bin Sarbini",
                "role": "Penolong Pengarah (Pegawai Hal Ehwal Islam)", "unit": "Bahagian Pengurusan Masjid & Surau, JAINJ"},
 "cards": [
   {"kind": "isbat",  "s": to_out(22.40), "e": to_out(26.10)},
   {"kind": "kaedah", "s": to_out(38.40), "e": to_out(42.20)},
   {"kind": "juzuk10", "s": to_out(43.55), "e": to_out(49.55)},
   {"kind": "bacaan", "s": to_out(55.0), "e": to_out(60.6)},
   {"kind": "juzuk1", "s": to_out(86.80), "e": to_out(94.30), "rows": [round(to_out(90.40)-to_out(86.80),2), round(to_out(92.45)-to_out(86.80),2)]},
 ],
 "chips": [{"t": "Awal surah", "s": to_out(65.80)}, {"t": "Awal maqra'", "s": to_out(67.40)},
           {"t": "Tengah muka surat", "s": to_out(68.90)}, {"t": "Hujung muka surat", "s": to_out(70.90)}],
 "chipsEnd": to_out(73.5),
}
# ---- base pieces in output order ------------------------------------------------------------------
pieces = [{"kind": "hook", "out": 0.0, "dur": L["hook"]}, {"kind": "navy", "out": L["hook"], "dur": L["title"]}]
zoom, last_g = 1.0, None
for r in R:
    if r["grp"] != last_g: zoom = 1.07 if zoom == 1.0 else 1.0; last_g = r["grp"]
    a, b = r["src_in"], r["src_out"]; cuts = []
    for (ba, bb, f, ip) in BROLL:
        s, e = max(a, ba), min(b, bb)
        if e - s > 0.2: cuts.append((s, e, f, ip + (s-ba)))
    cuts.sort(); t = a
    def add(kind, s, e, **kw):
        pieces.append({"kind": kind, "out": round(U0 + r["out_in"] + (s-a), 3), "dur": round(e-s, 3), "src": s, "zoom": zoom, **kw})
    for (s, e, f, ip) in cuts:
        if s - t > 0.05: add("ustaz", t, s)
        add("broll", s, e, file=f, inpoint=round(ip, 3)); t = e
    if b - t > 0.02: add("ustaz", t, b)
    if r is not R[-1]: pieces[-1]["dur"] = round(pieces[-1]["dur"] - 0.025, 3)   # audio cross-fade overlap
pieces.append({"kind": "navy", "out": round(L["u0"]+L["ustaz"], 3), "dur": L["end"]})
json.dump({"duration": L["total"], "layout": L, "captions": caps, "gfx": gfx, "pieces": pieces, "words": toks},
          open(out, "w"), indent=1, ensure_ascii=False)
print("captions", len(caps), "pieces", len(pieces), "duration", L["total"])
for c in caps: print(f'{c["s"]:7.2f}-{c["e"]:7.2f}', " ".join(w["t"]+("*" if w["em"] else "") for w in c["words"]))
