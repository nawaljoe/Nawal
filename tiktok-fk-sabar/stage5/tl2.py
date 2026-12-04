import json
d=json.load(open('/tmp/ust/stt_med.json'))
segs=[(s['start'],s['end']) for s in d]
END=185.0; START=0.0
KEEP=[]  # (src0,src1)
cur0=max(segs[0][0]-0.15,0)
cur1=segs[0][1]
for i in range(1,len(segs)):
    a,b=segs[i]; gap=a-cur1
    hadith=(cur1>=139.0 and a<=145.0)
    if gap<=1.0 or hadith:
        cur1=b; continue
    KEEP.append((cur0,cur1+0.30)); cur0=a-0.30; cur1=b
KEEP.append((cur0,min(cur1+0.4,END)))
T0=9.05  # mula cerita dalam video akhir (hook 5.4 + soalan 2.6 + beep 1.05)
TL=[];t=T0
for k,(a,b) in enumerate(KEEP): TL.append(dict(name=f'K{k:02d}',s0=a,s1=b,o0=t,o1=t+(b-a))); t+=b-a
TOTAL=t
if __name__=='__main__':
    for s in TL: print(s['name'],f"{s['s0']:.2f}-{s['s1']:.2f} -> {s['o0']:.2f}-{s['o1']:.2f}")
    print('total',TOTAL, 'story',TOTAL-T0)
