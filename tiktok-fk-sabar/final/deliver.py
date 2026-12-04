import json,sys
sys.path.insert(0,'.')
from lib4 import TL,HOOK,FREEZE0
caps=json.load(open('caps_src.json'))
byn={s['name']:s for s in TL}
def ts(x):
    h=int(x//3600);m=int(x%3600//60);s=x%60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000)):03d}"
out=[];n=0
for a,b,txt,nm in caps:
    s=byn[nm]; o0=s['o0']+a-s['s0']; o1=s['o0']+b-s['s0']; n+=1
    out.append(f"{n}\n{ts(o0)} --> {ts(o1)}\n{txt}\n")
open('final_tiktok.srt','w',encoding='utf-8').write("\n".join(out))
L=["CUT LIST (sumber -> video akhir)","Hook: klip drama 'Suamiku Anak Mak' (TikTok, klip 587.9s+) 0.00-4.30s (freeze + teks pada 3.50s)"]
for s in TL: L.append(f"{s['name']}: 1203.mp4 {s['s0']:.2f}-{s['s1']:.2f}s -> {s['o0']:.2f}-{s['o1']:.2f}s")
L.append(f"Outro FK_OUTRO.mp4 0-10s -> {TL[-1]['o1']-0.5:.2f}-{TL[-1]['o1']+9.5:.2f}s (crossfade 0.5s)")
open('cutlist.txt','w').write("\n".join(L)); print("\n".join(L))
