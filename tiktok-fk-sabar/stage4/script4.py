import json, re
from lib4 import TL, HOOK
segs=json.load(open('/tmp/ust/stt_med.json')); W=[(w[0].strip(),w[1],w[2]) for s in segs for w in s['words']]
SUB={'ajak':'ajar','kemudahan':'kemudaratan','pengabayan':'pengabaian','zalimi':'dizalimi','zalimi.':'dizalimi.','bakat':'pakar'}
def fix(words):
    out=[];i=0
    while i<len(words):
        t,a,b=words[i]
        if t.lower().strip('.,')=='di' and i+1<len(words) and words[i+1][0].lower().startswith('zalimi'):
            out.append(('di'+words[i+1][0].lower(),a,words[i+1][2])); i+=2; continue
        if t.lower()=='sebab' and i+1<len(words) and words[i+1][0].lower()=='contoh': t='Sebagai'
        if t.lower()=='dalam' and i+1<len(words) and words[i+1][0].lower()=='bakat': t='dan'
        if t.lower()=='bakat': t='pakar'
        if t.lower().strip('.,') in SUB: t=SUB[t.lower().strip('.,')]+('.' if t.endswith('.') else '')
        if t.lower().strip('.,')=='lah': i+=1; continue
        if t.lower().strip('.,')=='yang' and a>147.5 and a<149: t='Dan'
        if t.startswith('-') and out: out[-1]=(out[-1][0]+t,out[-1][1],b); i+=1; continue
        out.append((t,a,b)); i+=1
    return out
KEY=re.compile(r'sabar|zalim|islam',re.I)
CAPS=[]   # (src_t0, src_t1, text)
for sg in TL:
    ws=[w for w in W if sg['s0']-0.05<=w[1]<sg['s1']-0.02]
    cut=False; tmp=[]
    for k,w in enumerate(ws):
        if k>0 and w[1]>=sg['s1']-0.35 and ws[k-1][0].endswith(('.','?','!')): cut=True
        if not cut: tmp.append(w)
    ws=tmp
    for k in range(1,len(ws)):
        if not ws[k-1][0].endswith(('.','?','!')) and ws[k][0].lower() not in ('islam','allah') and ws[k][0][:1].isupper():
            ws[k]=(ws[k][0][0].lower()+ws[k][0][1:],ws[k][1],ws[k][2])
    ws=fix(ws)
    for k in range(1,len(ws)):
        if not ws[k-1][0].endswith(('.','?','!')) and ws[k][0].lower() not in ('islam','allah') and ws[k][0][:1].isupper(): ws[k]=(ws[k][0][0].lower()+ws[k][0][1:],ws[k][1],ws[k][2])
    # buang kata terpotong sempadan / hadith (diganti manual)
    ws=[w for w in ws if not (141.3<=w[1]<=144.55)]
    chunks=[];cur=[]
    for w in ws:
        cur.append(w)
        if w[0].endswith(('.','?','!',',')) or len(cur)>=6 or sum(len(x[0])+1 for x in cur)>34: chunks.append(cur);cur=[]
    if cur: chunks.append(cur)
    # gabung chunk 1 perkataan pendek dengan jiran
    merged=[]
    for c in chunks:
        if merged and len(c)<=1 and len(merged[-1])+len(c)<=6: merged[-1]+=c
        else: merged.append(c)
    prev_end=True
    for k,c in enumerate(merged):
        t0=c[0][1]; t1=(merged[k+1][0][1] if k+1<len(merged) else c[-1][2]+0.15)
        t0=max(t0,sg['s0']); t1=min(max(t1,t0+0.5),sg['s1'])
        words_=[x[0] for x in c]
        if not prev_end: words_[0]=words_[0][0].lower()+words_[0][1:] if words_[0].lower() not in ('islam','allah') else words_[0]
        else: words_[0]=words_[0][0].upper()+words_[0][1:]
        prev_end=c[-1][0].endswith(('.','?','!'))
        txt=' '.join(words_).rstrip(',.')
        CAPS.append((t0,(min(t1,141.10) if 139.7<t0<141.1 else t1),txt,sg['name']))
# hadith (manual, lafaz disahkan pengguna)
CAPS.append((141.10,142.72,'Rasulullah SAW bersabda:','S6'))
CAPS.append((142.72,144.60,'Lā ḍarara wa lā ḍirār','S6'))
CAPS.sort(key=lambda x:x[0])
json.dump(CAPS,open('caps_src.json','w'),ensure_ascii=False,indent=0)
for c in CAPS: print(f'{c[0]:7.2f}-{c[1]:7.2f} [{c[3]}] {c[2]}')
