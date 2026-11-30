#!/usr/bin/env python3
"""EDL: ranges of the Ustaz source kept (in source seconds). Each cut point is snapped to the
quietest 10 ms frame within +-SNAP s so we never cut inside a syllable.
usage: edl.py <audio16k.wav> <edl.json>"""
import sys, json, wave, numpy as np

# (start, end, note): every range starts and ends in a pause BETWEEN sentences/clauses -> no sentence is cut short.
# Cut points snap to the quietest 10 ms within +-SNAP.  Cut points in EXACT are used as written.
RANGES = [
 (16.92, 29.85, "A-C  elaun galakan menghafaz negeri Johor / Isbat / Isbat nak mengesahkan dah hafaz, cuma kita tak... dia kena baca"),
 (35.35, 60.35, "D-E  kita soal ikut kaedah Majlis Agama; mohon baru 10 juzuk = 20 soalan; sambung bacaan 2 minit / 8-9 baris"),
 (62.20, 73.62, "F1   ikut panel menilai; mungkin awal surah / awal maqra' / tengah / hujung muka surat; bergantung kepada"),
 (74.90, 94.37, "F2-G kebijaksanaan panel; sama ada pemohon layak...; satu juzuk dua soalan, 4 maqra' awal / 4 akhir"),
 (94.37, 102.30, "H1   terpulang pada panel, nak tanya tengah-tengah, tapi kebanyakan ni"),
 (103.90, 108.90, "H2   biasanya dia akan tebuk lah, jarang-jarang kalau tanya awal surah tu"),
 (112.80, 127.25, "I    biasanya jarang-jarang sebab nak random; pastikan memang dah hafaz; membuktikan menghafazkan Quran"),
]
EXACT = {60.35, 73.62, 74.90, 127.25}   # 73.62: end of "kepada" before the cough (74.0-74.8) ; 74.90: first speech after it
PAUSE_DB, PAUSE_MIN, KEEP = 56, 0.34, 0.15   # a real pause (<56 dB, >=0.34 s) inside a range is shortened to 2*KEEP
SNAP = 0.14
def main():
    w = wave.open(sys.argv[1]); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
    n = 160; e = np.array([np.sqrt(np.mean(a[i:i+n]**2)) for i in range(0, len(a)-n, n)])
    e = np.convolve(e, np.ones(3)/3, "same")
    def snap(t):
        i = int(t*100); lo, hi = max(0, i-int(SNAP*100)), min(len(e)-1, i+int(SNAP*100))
        return (lo + int(np.argmin(e[lo:hi+1])))/100.0
    edb = 20*np.log10(e + 1)
    def pauses(lo, hi):
        res, i = [], int(lo*100)
        while i < int(hi*100):
            if edb[i] < PAUSE_DB:
                j = i
                while j < int(hi*100) and edb[j] < PAUSE_DB: j += 1
                if (j-i)/100 >= PAUSE_MIN: res.append((i/100, j/100))
                i = j
            else: i += 1
        return res
    out = []
    for g, (s0, e0, note) in enumerate(RANGES):
        s2 = s0 if s0 in EXACT else snap(s0); e2 = e0 if e0 in EXACT else snap(e0)
        # contiguous ranges would double-count; keep as given
        cuts = [(a+KEEP, b-KEEP) for a, b in pauses(s2, e2) if b-a >= PAUSE_MIN and a > s2+0.2 and b < e2-0.2]
        t = s2
        for (ca, cb) in cuts:
            out.append({"src_in": round(t, 3), "src_out": round(ca, 3), "grp": g, "note": note}); t = cb
        out.append({"src_in": round(t, 3), "src_out": round(e2, 3), "grp": g, "note": note})
    json.dump({"ranges": out}, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
    tot = sum(r["src_out"]-r["src_in"] for r in out)
    for r in out: print(f'g{r["grp"]} {r["src_in"]:7.2f} -> {r["src_out"]:7.2f}  {r["src_out"]-r["src_in"]:5.2f}s  {r["note"][:60]}')
    print("total", round(tot, 2))
main()
