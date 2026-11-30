#!/usr/bin/env python3
"""Transkrip (Word) video Elaun Isbat daripada Whisper verbatim + pembetulan ejaan; masa = masa dalam video akhir.
usage: transkrip_docx.py <verb.json> <edl_out.json> <out.docx>"""
import sys, json, re
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
verb, edl, out = sys.argv[1:4]
V = [x for x in json.load(open(verb)) if x["s"] < 105.2]
R = json.load(open(edl))["ranges"]; U0 = 9.1
def to_out(src):
    for r in R:
        if r["src_in"]-1e-6 <= src <= r["src_out"]+1e-6: return U0 + r["out_in"] + (src - r["src_in"])
    nxt = [r for r in R if r["src_in"] > src]
    return U0 + (nxt[0]["out_in"] if nxt else R[-1]["out_out"])
def norm(s): return re.sub(r"[^\w'\-]", "", s.lower())
FIX = {"allowan":"elaun","galakkan":"galakan","isbah":"Isbat","suruh":"surah","makrok":"maqra'","ilang":"elaun","ilham":"elaun",
       "huru":"guru","semenisinya":"semestinya","madin":"Majlis","kebijakan":"kebijaksanaan","namakan":"dinamakan","hasilnya":"Asalnya",
       "sepuluh":"10","lapan":"8","sembilan":"9"}
FILLER = {"haa","aa","aaa","emm","err","ehm","hmm","ah","ha"}
UNSURE_WORDS = {"korang","bahagian","suatu","tetap","tiga"}   # conflicting Whisper passes
toks = []
for x in V:
    n = norm(x["w"])
    if n in FILLER: continue                                    # approved removals
    if n == "apa" and 71.5 < x["s"] < 73.5: continue            # cough region (muted)
    if n == "duk": continue                                        # "tetap duk lah" = "tertakluk lah"
    if n == "kita" and 80.5 < x["s"] < 81.3: continue                # bahagian tidak jelas
    t = x["w"]; punct = re.search(r"[.,?]+$", t); punct = punct.group(0) if punct else ""
    core = re.sub(r"[.,?\"]+$", "", t).strip('"')
    if n.startswith("-"): 
        if toks: toks[-1]["t"] = toks[-1]["t"].rstrip(".,") + core + punct; continue
    if n == "tetap": core = "tertakluk"
    if n == "diisyabah": core = "[tidak jelas]"
    if norm(core) in FIX: core = FIX[norm(core)] if not core[0].isupper() else FIX[norm(core)].capitalize()
    if norm(core) == "dua" and False: pass
    if toks and norm(toks[-1]["t"]) == "majlis" and norm(core) == "agama": core = "Agama"
    sure = not (x["p"] < 0.35 or norm(x["w"]) in UNSURE_WORDS) or norm(x["w"]) in ("allowan","ilang","ilham","isbah","madin","huru","semenisinya","kebijakan","makrok","suruh")
    toks.append({"t": core + punct, "s": x["s"], "sure": sure})
# merge "dua puluh" -> 20 , "dua minit" kept
i = 0; M = []
while i < len(toks):
    a = toks[i]
    if norm(a["t"]) == "dua" and i+1 < len(toks) and norm(toks[i+1]["t"]) == "puluh":
        M.append({"t": "20" + (re.search(r"[.,?]+$", toks[i+1]["t"]) or [""])[0] if re.search(r"[.,?]+$", toks[i+1]["t"]) else "20", "s": a["s"], "sure": True}); i += 2; continue
    M.append(a); i += 1
toks = M
sent, cur = [], []
for tk in toks:
    cur.append(tk)
    if re.search(r"[.?]$", tk["t"]): sent.append(cur); cur = []
if cur: sent.append(cur)
def mmss(t): return f"{int(t//60)}:{t%60:04.1f}"

d = Document()
st = d.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(11)
for s in d.sections: s.left_margin = s.right_margin = Cm(2.2); s.top_margin = s.bottom_margin = Cm(2)
h = d.add_heading("Transkrip: Elaun Isbat", 0)
p = d.add_paragraph(); r = p.add_run("Video TikTok · Ustaz Hj Mohd Syazali bin Sarbini, Penolong Pengarah (Pegawai Hal Ehwal Islam), Bahagian Pengurusan Masjid & Surau, JAINJ"); r.italic = True
p = d.add_paragraph("Transkrip daripada Whisper (large-v3) dan disemak dengan konteks. Masa ialah masa dalam video akhir. Perkataan filler (haa, aa) yang dibuang dalam suntingan tidak dimasukkan. Perkataan bertanda [?] tidak pasti dan perlu disahkan.")
d.add_heading("1. Hook – Menteri Besar Johor", 1)
d.add_paragraph("0:00  “Insentif galakan menghafaz Al-Quran, RM5.9 juta ringgit.”")
d.add_paragraph("YAB Dato’ Onn Hafiz bin Ghazi, Menteri Besar Johor – Belanjawan Johor 2027 (nama dan tajuk daripada papan nama dan slaid dalam rakaman).").runs[0].italic = True
d.add_heading("2. Penerangan Ustaz", 1)
tb = d.add_table(rows=1, cols=2); tb.style = "Light Grid Accent 1"; tb.autofit = False
tb.rows[0].cells[0].text = "Masa"; tb.rows[0].cells[1].text = "Ayat"
for sn in sent:
    row = tb.add_row().cells; row[0].text = mmss(to_out(sn[0]["s"]))
    para = row[1].paragraphs[0]
    for k, tk in enumerate(sn):
        run = para.add_run(tk["t"] + (" " if k < len(sn)-1 else ""))
        if not tk["sure"]: run.font.color.rgb = RGBColor(0xC0, 0x39, 0x2B); run.text = tk["t"] + " [?]" + (" " if k < len(sn)-1 else "")
tb.columns[0].width = Cm(2.2); tb.columns[1].width = Cm(14.2)
for r_ in tb.rows: r_.cells[0].width = Cm(2.2); r_.cells[1].width = Cm(14.2)
d.add_heading("3. Nota semakan", 1)
for t in ["Perkataan [?] (merah): Whisper memberi bacaan berbeza pada setiap percubaan, atau keyakinan rendah. Contoh: ayat “contoh … daripada ayat 1 sampai habis”, “juzuk 3 tu tak”, dan hujung ayat “… menerima elaun [tidak jelas]” (±1:24).",
          "Ejaan yang saya andaikan: elaun (Whisper: allowan/ilaun/ilham), Isbat (isbah), maqra’ (makrok), guru (huruf), kebijaksanaan (kebijakan), semestinya (semenisinya), Majlis Agama (madin agama).",
          "Perkataan “apa” dikekalkan mengikut arahan. Satu “apa” semasa Ustaz batuk (~1:12 dalam video) tidak dimasukkan kerana bahagian itu disenyapkan.",
          "Batuk di sekitar 1:12–1:14 disenyapkan, dan 11 bunyi “haa/aa” dibuang."]:
    d.add_paragraph(t, style="List Bullet")
d.save(out); print(len(sent), "ayat")
for sn in sent: print(mmss(to_out(sn[0]["s"])), " ".join(t["t"] for t in sn))
