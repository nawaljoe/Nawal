import json,sys
sys.path.insert(0,'.')
import overlay as O
from tl2 import TL,T0,TOTAL
def ts(x):
    h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000)):03d}"
caps=json.load(open('caps2.json'))
rows=[(5.4,8.0,"Apa beza sabar dengan dizalimi?")]
for a,b,i in O.CAPO: rows.append((a,b,caps[i][2]))
rows.sort()
with open('final_tiktok.srt','w') as f:
    for n,(a,b,t) in enumerate(rows,1): f.write(f"{n}\n{ts(a)} --> {ts(max(b,a+0.4))}\n{t}\n\n")
cl=["SENARAI POTONGAN (garis masa video akhir)","",
"0.00-5.40   HOOK: klip drama 'Suamiku Anak Mak' (ep. 588.0-593.4s) hingga reaksi sedih Zara, freeze di akhir",
"5.40-8.00   FREEZE reaksi Zara (kabur+gelap) + ustazah bertanya: 'apa beza sabar dengan dizalimi' (1203.mp4 23.0-25.45s)",
"8.00-9.05   Glitch TV + beep",""]
for s in TL: cl.append(f"{s['o0']:.2f}-{s['o1']:.2f}   USTAZAH (latar asal dikaburkan) sumber {s['s0']:.2f}-{s['s1']:.2f}s")
cl+=["","GRAFIK (hanya ketika ustazah menunduk):"]
for s in O.SCN: cl.append(f"{s['o0']:.2f}-{s['o1']:.2f}   {s['n']}")
cl+=["",f"{TOTAL-0.5:.2f}-{TOTAL+O.OUTRO_LEN if hasattr(O,'OUTRO_LEN') else TOTAL:.2f}   OUTRO FK_OUTRO.mp4 (silang pudar 0.5s)"]
open('cutlist.txt','w').write('\n'.join(cl))
print(len(rows))
