#!/usr/bin/env python3
"""Base picture (no text): MB hook crop, navy cards, Ustaz jump-cuts with minimal punch-ins, B-roll cut-aways.
usage: render_base.py <ustaz.mp4> <mb.mp4> <broll_dir> <timeline.json> <workdir> <base.mp4>"""
import sys, json, subprocess, os
import numpy as np
from PIL import Image
ust, mb, bdir, tl, wd, out = sys.argv[1:7]
wd = os.path.abspath(wd); T = json.load(open(tl)); P = T["pieces"]; os.makedirs(f"{wd}/pcs", exist_ok=True)
W, H = 1080, 1920
# navy gradient + legibility gradient
y = np.linspace(0, 1, H)[:, None]; x = np.linspace(0, 1, W)[None, :]
c0, c1 = np.array([8, 20, 52]), np.array([18, 44, 104])
img = (c0[None, None, :] * (1-y[..., None]) + c1[None, None, :] * (y[..., None]*0.6 + x[..., None]*0.4*0) ).astype(np.uint8)
Image.fromarray(np.broadcast_to(img, (H, W, 3)).copy()).save(f"{wd}/navy.png")
a = np.zeros((H, W, 4), np.uint8); yy = np.arange(H)
alpha = np.clip((yy-950)/750, 0, 1)**1.4*0.62 + np.clip((420-yy)/420, 0, 1)*0.38
a[..., 3] = (np.broadcast_to(alpha[:, None], (H, W))*255).astype(np.uint8); a[..., :3] = (5, 10, 26)
Image.fromarray(a).save(f"{wd}/grad.png")

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(" ".join(cmd), r.stderr[-800:], file=sys.stderr); sys.exit(1)
ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", "-r", "30", "-an"]
ALPHA = os.environ.get("ALPHA"); BGPNG = os.environ.get("BGPNG"); TMASK = os.environ.get("TMASK")
files = []
ST = [round(p["out"]*30) for p in P] + [round(T["duration"]*30)]
for i, p in enumerate(P):
    p["dur"] = (ST[i+1]-ST[i]) / 30.0          # frame-quantised so pieces never drift against the audio
    NF = ST[i+1]-ST[i]
    f = f"{wd}/pcs/p{i:02d}.mp4"; d = f"{p['dur']:.3f}"; k = p["kind"]
    if os.path.exists(f) and not os.environ.get("REDO"): files.append(f); continue
    if k == "hook":
        # MB (left panel of the 16:9 chamber feed), slow push-in, placed under the logo band
        fg = ("[0:v]crop=860:1080:0:0,scale=1080:-2,scale=w='trunc(1080*(1+0.045*t/%s)/2)*2':h=-2:eval=frame,crop=1080:1356[mb];"
              "[1:v][mb]overlay=0:300:shortest=1,format=yuv420p[v]" % d)
        run(["ffmpeg","-nostdin","-v","error","-y","-t",d,"-i",mb,"-loop","1","-framerate","30","-i",f"{wd}/navy.png",
             "-filter_complex",fg,"-map","[v]","-t",d]+ENC+["-frames:v",str(NF),f])
    elif k == "navy":
        run(["ffmpeg","-nostdin","-v","error","-y","-loop","1","-framerate","30","-t",d,"-i",f"{wd}/navy.png"]+ENC+["-frames:v",str(NF),f])
    elif k == "ustaz":
        # smooth, continuous push-in / pull-out (never a jump) -- the speech itself is untouched
        # Smooth zoom: composite is up-sampled 2x (Lanczos) and zoompan crops it with an ease-in/out curve, so every frame moves
        # by sub-pixel amounts (the old integer scale/crop stepped visibly -> "tersangkut").  Mild sharpen restores crispness.
        N = max(2, int(round(p.get("zdur", float(d))*30))); off = int(round(p.get("zoff", 0.0)*30))
        e = f"(0.5-0.5*cos(PI*(on+{off})/{N}))"
        z = f"1+0.06*{e}" if p.get("dir", 0) == 0 else f"1.06-0.06*{e}"
        zoom = (f"scale=2160:3840:flags=lanczos,zoompan=z='{z}':x='iw/2-iw/zoom/2':y='(ih-ih/zoom)*0.3':d=1:s=1080x1920:fps=30,"
                f"unsharp=5:5:0.45:5:5:0.0,format=yuv420p")
        if ALPHA:   # background replaced: RVM matte -> trimmed + softened edge, desk kept, foreground colour-matched
            if os.environ.get("NOGLOW"):    # blurred wood background: neutral colour, no back-light
                fg = (f"[1:v]format=gray,erosion,gblur=sigma=0.9[a];[3:v]format=gray[tm];[a][tm]blend=all_mode=lighten[am];"
                      f"[0:v]format=gbrp,eq=contrast=1.03:saturation=1.02,format=rgba[fg];"
                      f"[fg][am]alphamerge[fga];[2:v][fga]overlay=shortest=1,{zoom}[v]")
            else:
                # soft blue back-light behind the subject separates the black songkok from the dark background
                fg = (f"[1:v]format=gray,erosion,gblur=sigma=0.9[a];[3:v]format=gray[tm];[a][tm]blend=all_mode=lighten[am0];[am0]split[am][ag];"
                      f"[ag]gblur=sigma=55,lut=y=val*0.55[g];[4:v]format=rgba[bl];[bl][g]alphamerge[glow];[2:v][glow]overlay=shortest=1[bg2];"
                      f"[0:v]format=gbrp,eq=contrast=1.04:saturation=1.03,colorbalance=bs=0.03:bm=0.015:rs=-0.01,format=rgba[fg];"
                      f"[fg][am]alphamerge[fga];[bg2][fga]overlay=shortest=1,{zoom}[v]")
            run(["ffmpeg","-nostdin","-v","error","-y","-ss",f"{p['src']:.3f}","-t",d,"-i",ust,"-ss",f"{p['src']:.3f}","-t",d,"-i",ALPHA,
                 "-loop","1","-framerate","30","-i",BGPNG,"-loop","1","-framerate","30","-i",TMASK,"-f","lavfi","-i","color=c=0x3a8ee6:s=1080x1920:r=30",
                 "-filter_complex",fg,"-map","[v]","-t",d]+ENC+["-frames:v",str(NF),f])
        else:
            run(["ffmpeg","-nostdin","-v","error","-y","-ss",f"{p['src']:.3f}","-t",d,"-i",ust,"-vf",zoom]+ENC+["-frames:v",str(NF),f])
    elif k == "broll":
        fg = ("[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=saturation=1.06:contrast=1.05:brightness=-0.04,"
              "scale=w='trunc(1080*(1.03+0.05*t/%s)/2)*2':h=-2:eval=frame,crop=1080:1920,fps=30[b];[b][1:v]overlay=0:0,format=yuv420p[v]" % d)
        run(["ffmpeg","-nostdin","-v","error","-y","-ss",f"{p['inpoint']:.3f}","-t",d,"-i",f"{bdir}/{p['file']}.MOV",
             "-loop","1","-framerate","30","-i",f"{wd}/grad.png","-filter_complex",fg,"-map","[v]","-t",d]+ENC+["-frames:v",str(NF),f])
    files.append(f)
    print(i, k, d, flush=True)
with open(f"{wd}/pcs/list.txt", "w") as fh:
    for f in files: fh.write(f"file '{f}'\n")
run(["ffmpeg","-nostdin","-v","error","-y","-f","concat","-safe","0","-i",f"{wd}/pcs/list.txt","-c:v","libx264","-preset","medium",
     "-crf","15","-pix_fmt","yuv420p","-r","30",out])
