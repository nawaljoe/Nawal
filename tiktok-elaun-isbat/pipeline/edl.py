#!/usr/bin/env python3
"""EDL: ranges of the Ustaz source kept (in source seconds). Each cut point is snapped to the
quietest 10 ms frame within +-SNAP s so we never cut inside a syllable.
usage: edl.py <audio16k.wav> <edl.json>"""
import sys, json, wave, numpy as np

# (start, end, note)  -- note is for the storyboard only
RANGES = [
 (16.95, 21.15, "definisi: elaun galakan menghafal negeri Johor / Isbat"),
 (22.15, 25.95, "Isbat = mengesahkan dah hafal"),
 (27.50, 29.85, "bila nak mengesahkan, dia kena baca"),
 (35.35, 41.20, "kita akan soal dia ikut kaedah dilulus Majlis Agama"),
 (41.20, 60.00, "mohon baru 10 juzuk = 20 soalan; sambung bacaan 2 minit / 8-9 baris"),
 (62.30, 64.55, "ikut panel nak menilai"),
 (64.55, 73.30, "mula awal surah, awal makra', tengah / hujung muka surat"),   # batuk 74.0-74.8 dibuang
 (74.95, 77.06, "bergantung kepada kebijaksanaan panel"),
 (85.20, 94.05, "satu juzuk 2 soalan: 4 makra' awal, 4 akhir"),
 (94.05, 101.30, "terpulang pada panel, nak tanya tengah-tengah"),
 (101.30, 102.33, "tapi kebanyakan ni"),
 (103.95, 105.55, "dia akan tebuk lah"),
 (112.75, 116.20, "jarang-jarang awal surah, sebab nak random"),
 (116.20, 118.45, "pastikan mereka memang dah hafaz"),
 (118.45, 127.00, "penutup: soal kaedah macam tu membuktikan hafazkan Quran"),
]
SNAP = 0.14
EXACT = {77.06: True}   # snapping would pull this cut into the onset of 'Sama ada'
def main():
    w = wave.open(sys.argv[1]); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
    n = 160; e = np.array([np.sqrt(np.mean(a[i:i+n]**2)) for i in range(0, len(a)-n, n)])
    e = np.convolve(e, np.ones(3)/3, "same")
    def snap(t):
        i = int(t*100); lo, hi = max(0, i-int(SNAP*100)), min(len(e)-1, i+int(SNAP*100))
        return (lo + int(np.argmin(e[lo:hi+1])))/100.0
    out, t0 = [], 0.0
    prev_end = None
    for s, en, note in RANGES:
        s2 = s if prev_end is not None and abs(s-prev_end) < 0.01 else snap(s)   # contiguous ranges stay contiguous
        e2 = en if EXACT.get(en) else snap(en)
        out.append({"src_in": s2, "src_out": e2, "note": note}); prev_end = en
    # make contiguous ranges share the snapped point
    for i in range(1, len(out)):
        if abs(RANGES[i][0]-RANGES[i-1][1]) < 0.01: out[i]["src_in"] = out[i-1]["src_out"]
    json.dump({"ranges": out}, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
    tot = sum(r["src_out"]-r["src_in"] for r in out)
    for r in out: print(f'{r["src_in"]:7.2f} -> {r["src_out"]:7.2f}  {r["src_out"]-r["src_in"]:5.2f}s  {r["note"]}')
    print("total", round(tot, 2))
main()
