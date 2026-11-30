#!/usr/bin/env python3
"""Gaya vlog kempen: bakar tajuk hook merah, kapsyen bold, label konteks, sisip meme & kad penutup.

Guna:  python3 vlog_overlay.py mentah.mp4 cues.json keluar.mp4
Lihat contoh/cues.contoh.json. Meme: nama dalam assets/meme (cth. "kucing_marah") atau laluan. SFX: assets/sfx (jana_sfx.py).
"""
import json, subprocess, sys, tempfile, os

FONT = os.environ.get("GAYA_FONT", "Montserrat ExtraBold")  # jatuh ke Inter ExtraBold jika tiada
FALLBACK = "Inter ExtraBold"

def bgr(hexrgb):  # "#RRGGBB" -> ASS &H00BBGGRR
    h = hexrgb.lstrip("#"); return f"&H00{h[4:6]}{h[2:4]}{h[0:2]}".upper()

# (isi, garis, ketebalan garis) — ketiga-tiga dilihat dalam video rujukan
GAYA = {
    "biru":   ("#FFFFFF", "#1B1B7A", 4),   # lalai: putih + garis biru tua
    "oren":   ("#FFB000", "#7A1010", 4),   # kuning-oren + garis merah tua (video daging)
    "pink":   ("#FF5FA8", "#FFFFFF", 3),   # pink + garis putih (video basikal)
}

def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def esc(s): return s.replace("\n", "\\N")

def build_ass(c, W, H):
    L = [
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 2", "",
        "[V4+ Styles]",
        "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
    ]
    fs_cap = round(W * 0.072); fs_hook = round(W * 0.125); fs_lbl = round(W * 0.052)
    # Tajuk hook & label: merah terang, garis hitam tebal, bayang merah (kesan 'glow')
    for n, fs, mv in (("Hook", fs_hook, round(H * 0.115)), ("Label", fs_lbl, round(H * 0.135))):
        L.append(f"Style: {n},{FONT},{fs},&H002424FF,&H000000FF,&H00000000,&H004040FF,-1,0,0,0,100,100,0,0,1,{round(W*0.007)},{round(W*0.004)},8,40,40,{mv},1")
    for n, (fill, line, thick) in GAYA.items():
        L.append(f"Style: Cap_{n},{FONT},{fs_cap},{bgr(fill)},&H000000FF,{bgr(line)},&H00000000,-1,0,0,0,100,100,0,0,1,{round(W*thick/720*1.0)},0,2,50,50,{round(H*0.235)},1")
    L += ["", "[Events]", "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    pop = r"{\fscx82\fscy82\t(0,110,\fscx100\fscy100)}"           # pop-in 110ms
    h = c.get("hook")
    if h:
        L.append(f"Dialogue: 2,{ts(h.get('start',0))},{ts(h.get('end',3))},Hook,,0,0,0,,{pop}{esc(h['text'].upper())}")
    for x in c.get("labels", []):
        L.append(f"Dialogue: 2,{ts(x['s'])},{ts(x['e'])},Label,,0,0,0,,{pop}{esc(x['t'].upper())}")
    for x in c.get("captions", []):
        st = x.get("style", c.get("caption_style", "biru"))
        L.append(f"Dialogue: 1,{ts(x['s'])},{ts(x['e'])},Cap_{st},,0,0,0,,{pop}{esc(x['t'])}")
    return "\n".join(L) + "\n"

def run(cmd): subprocess.run(cmd, check=True)

def main():
    src, cues_p, out = sys.argv[1:4]
    c = json.load(open(cues_p))
    pr = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height:format=duration", "-of", "json", src]))
    W = pr["streams"][0]["width"]; H = pr["streams"][0]["height"]
    tmp = tempfile.mkdtemp(); ass = os.path.join(tmp, "k.ass")
    open(ass, "w", encoding="utf-8").write(build_ass(c, W, H))
    # font: cuba nama utama, jatuh ke Inter jika tiada
    have = subprocess.run(["fc-list", FONT], capture_output=True, text=True).stdout.strip()
    if not have:
        txt = open(ass, encoding="utf-8").read().replace(FONT, FALLBACK); open(ass, "w", encoding="utf-8").write(txt)

    ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
    def meme(f): return f if os.path.exists(f) else os.path.join(ASSETS, "meme", f if f.endswith(".mp4") else f + ".mp4")
    def sfx(n): return n if os.path.exists(n) else os.path.join(ASSETS, "sfx", n if n.endswith(".wav") else n + ".wav")
    # SFX: manual ("sfx":[{s,name,vol}]) + auto_sfx (boom pada hook, pop pada label, whoosh sebelum sisip)
    S = [dict(x) for x in c.get("sfx", [])]
    if c.get("auto_sfx"):
        if c.get("hook"): S.append({"s": c["hook"].get("start", 0), "name": "boom", "vol": .8})
        S += [{"s": x["s"], "name": "pop", "vol": .6} for x in c.get("labels", [])]
        S += [{"s": max(0, x["s"] - .12), "name": "whoosh", "vol": .55} for x in c.get("inserts", [])]
    inputs = ["-i", src]; chain = []; cur = "[0:v]"; amix = []; n = 0
    for x in c.get("inserts", []):   # sisip meme/reaction: skrin penuh, 1-2s
        n += 1; f = meme(x["file"]); d = x.get("e", x["s"] + 1.6)
        inputs += ["-itsoffset", str(x["s"]), "-i", f]
        chain.append(f"[{n}:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1[m{n}]")
        chain.append(f"{cur}[m{n}]overlay=enable='between(t,{x['s']},{d})':eof_action=pass[o{n}]"); cur = f"[o{n}]"
        if x.get("audio", True):
            ms = int(x["s"] * 1000)
            amix.append(f"[{n}:a]atrim=0:{d-x['s']},volume={x.get('vol',1.0)},adelay={ms}|{ms}[a{n}]")
    for x in S:
        n += 1; inputs += ["-i", sfx(x["name"])]; ms = int(x["s"] * 1000)
        amix.append(f"[{n}:a]volume={x.get('vol',.7)},adelay={ms}|{ms},apad[a{n}]")
    chain.append(f"{cur}ass='{ass}'[v]")
    fc = ";".join(chain + amix); amap = ["-map", "0:a?"]
    if amix:
        names = [m.split("[")[-1].rstrip("]") for m in amix]
        fc += ";[0:a]" + "".join(f"[{a}]" for a in names) + f"amix=inputs={len(names)+1}:normalize=0:duration=first[a]"; amap = ["-map", "[a]"]
    body = os.path.join(tmp, "badan.mp4")
    run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "[v]", *amap,
         "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", body])
    if c.get("endcard"):                                   # kad penutup (poster kempen/logo), ~2.3s
        dur = c.get("endcard_dur", 2.3); end = os.path.join(tmp, "kad.mp4")
        run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-t", str(dur), "-i", c["endcard"], "-f", "lavfi", "-t", str(dur),
             "-i", "anullsrc=r=44100:cl=stereo", "-vf", f"scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30",
             "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", end])
        lst = os.path.join(tmp, "l.txt"); open(lst, "w").write(f"file '{body}'\nfile '{end}'\n")
        run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out])
    else:
        os.replace(body, out)
    print("siap:", out)

if __name__ == "__main__":
    main()
