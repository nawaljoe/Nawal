#!/usr/bin/env python3
"""Audio post: Demucs vocal stem -> HP/denoise/EQ/compress -> cut by EDL (25 ms cross-fades)
-> hook (MB) + silence for title card -> end tail.  Ustaz's ORIGINAL voice only (no AI voice).
usage: audio.py <vocals.wav> <orig_full44.wav> <mb_audio.wav> <edl.json> <workdir>"""
import sys, json, subprocess, os
voc, orig, mb, edl, wd = sys.argv[1:6]
E = json.load(open(edl))["ranges"]
def run(*a): subprocess.run(a, check=True)

# 1) Ustaz voice chain on the whole stem (zero-phase filters; gentle)
chain = ("highpass=f=75,afftdn=nr=10:nf=-38:tn=0,"
         "equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.1:g=2.0,"
         "acompressor=threshold=-22dB:ratio=2.6:attack=12:release=140:makeup=3")
# Demucs alone damaged some syllables (Whisper heard "boleh menguas", "isbah, apa, isbah") -> blend:
# 65 % denoised ORIGINAL + 35 % isolated vocal.  Keeps every syllable, still lowers room/background.
# Windows where Demucs found non-voice energy right on top of speech (cough / knock / throat clearing, found by
# comparing the no_vocals and vocals stems) use the isolated vocal 100 % (smooth 60 ms ramps); elsewhere the blend.
VOCAL_ONLY = [(74.90, 75.95), (76.20, 76.45), (93.25, 93.45)]
MUTE = []          # windows with NO words (pure cough) -> ducked, timing untouched
if os.environ.get("AUDIO_FIX"):
    _f = json.load(open(os.environ["AUDIO_FIX"])); VOCAL_ONLY = [tuple(x) for x in _f.get("vocal_only", [])]; MUTE = [tuple(x) for x in _f.get("mute", [])]
def ramp(a, b, r=0.06):   # 0..1..0 gain expression of t (source seconds)
    return f"clip((t-{a-r})/{r},0,1)*clip(({b+r}-t)/{r},0,1)"
gv = "+".join(ramp(a, b) for a, b in VOCAL_ONLY) or "0"
mv = "+".join(ramp(a, b, 0.04) for a, b in MUTE) or "0"   # 0..1 inside a mute window
run("ffmpeg","-nostdin","-v","error","-y","-i",orig,"-i",voc,"-filter_complex",
    "[0:a]afftdn=nr=9:nf=-40[o];[o][1:a]amix=inputs=2:weights=0.65 0.35:normalize=0[m];"
    f"[m]volume='1-min(1,{gv})':eval=frame[mb];[1:a]volume='min(1,{gv})':eval=frame[vv];"
    "[mb][vv]amix=inputs=2:weights=1 1:normalize=0[mx0];"
    f"[mx0]volume='1-0.97*min(1,{mv})':eval=frame[mx];[mx]"+chain+"[out]",
    "-map","[out]","-ar","48000",f"{wd}/ustaz_proc.wav")

# 2) cut + cross-fade chain
inputs, parts, XF = [], [], 0.025
fc = []
for i, r in enumerate(E):
    fc.append(f"[0:a]atrim={r['src_in']:.3f}:{r['src_out']:.3f},asetpts=PTS-STARTPTS[a{i}]")
cur = "a0"
for i in range(1, len(E)):
    fc.append(f"[{cur}][a{i}]acrossfade=d={XF}:c1=tri:c2=tri[x{i}]"); cur = f"x{i}"
run("ffmpeg","-nostdin","-v","error","-y","-i",f"{wd}/ustaz_proc.wav","-filter_complex",";".join(fc),"-map",f"[{cur}]",f"{wd}/ustaz_cut.wav")

# 2b) EDL timings after cross-fades (each join shortens by XF)
t = 0.0; out = []
for i, r in enumerate(E):
    d = r["src_out"] - r["src_in"]
    out.append({**r, "out_in": round(t, 3), "out_out": round(t + d, 3)})
    t += d - (XF if i < len(E)-1 else 0)
json.dump({"ranges": out, "ustaz_dur": round(t, 3)}, open(f"{wd}/edl_out.json", "w"), indent=1, ensure_ascii=False)
print("ustaz duration", round(t, 3))

# 3) Hook (MB), swooshes, mix.  Timeline: HOOK 0-6.0 | TITLE 6.0-8.6 | USTAZ 8.6-.. | END card 2.7 s
HOOK, TITLE, END = 6.5, 2.6, 2.7
U0 = HOOK + TITLE
total = U0 + t + END
fc = [
 f"[0:a]atrim=0:{HOOK},asetpts=PTS-STARTPTS,highpass=f=70,afftdn=nr=8,acompressor=threshold=-22dB:ratio=2.4:makeup=2,afade=t=out:st={HOOK-0.08}:d=0.08[mb]",
 f"[1:a]adelay={int(U0*1000)}|{int(U0*1000)},afade=t=in:st={U0}:d=0.02[us]",
 # synthesized swooshes (band-passed noise sweeps), no third-party samples
 f"anoisesrc=d=0.55:c=pink:r=48000:a=0.5,highpass=f=500,lowpass=f=6000,afade=t=in:d=0.22,afade=t=out:st=0.25:d=0.3,volume=0.5,adelay={int((HOOK-0.30)*1000)}|{int((HOOK-0.30)*1000)}[s1]",
 f"anoisesrc=d=0.55:c=pink:r=48000:a=0.5,highpass=f=500,lowpass=f=6000,afade=t=in:d=0.22,afade=t=out:st=0.25:d=0.3,volume=0.45,adelay={int((U0-0.30)*1000)}|{int((U0-0.30)*1000)}[s2]",
 f"anoisesrc=d=0.55:c=pink:r=48000:a=0.5,highpass=f=500,lowpass=f=6000,afade=t=in:d=0.22,afade=t=out:st=0.25:d=0.3,volume=0.45,adelay={int((U0+t-0.05)*1000)}|{int((U0+t-0.05)*1000)}[s3]",
 ]
extra = []
TLJ = os.environ.get("TL_JSON")
if TLJ and os.path.exists(TLJ):
    SF = json.load(open(TLJ)).get("sfx", [])
    def src(kind, v):
        if kind == "whoosh": return f"anoisesrc=d=0.5:c=pink:r=48000:a=0.5,highpass=f=450,lowpass=f=7000,afade=t=in:d=0.2,afade=t=out:st=0.22:d=0.28,volume={0.5*v}"
        if kind == "swish":  return f"anoisesrc=d=0.28:c=pink:r=48000:a=0.5,highpass=f=1200,lowpass=f=9000,afade=t=in:d=0.1,afade=t=out:st=0.1:d=0.18,volume={0.35*v}"
        if kind == "tick":   return f"sine=f=2600:d=0.05:r=48000,afade=t=out:d=0.045,volume={0.4*v}"
        if kind == "impact": return f"sine=f=52:d=0.55:r=48000,afade=t=in:d=0.005,afade=t=out:st=0.05:d=0.5,lowpass=f=140,volume={1.1*v}"
        raise SystemExit("sfx kind " + kind)
    for i, x in enumerate(SF):
        ms = int(max(0, x["t"]) * 1000)
        fc.append(f"{src(x['kind'], x.get('v', 1.0))},adelay={ms}|{ms},aformat=channel_layouts=stereo[x{i}]")
        extra.append(f"[x{i}]")
n = 5 + len(extra)
fc.append("[mb][us][s1][s2][s3]" + "".join(extra) + f"amix=inputs={n}:normalize=0,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.2:LRA=9[out]")
run("ffmpeg","-nostdin","-v","error","-y","-i",mb,"-i",f"{wd}/ustaz_cut.wav","-filter_complex",";".join(fc),
    "-map","[out]","-t",f"{total:.3f}","-ar","48000",f"{wd}/mix.wav")
json.dump({"hook":HOOK,"title":TITLE,"u0":U0,"ustaz":t,"end":END,"total":round(total,3)}, open(f"{wd}/layout.json","w"))
print("main total", round(total,3))
