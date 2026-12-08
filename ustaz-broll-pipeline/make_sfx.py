# Jana SFX asli (sintetik) — whoosh, pop, ding, hit, no. Output: WAV 48kHz stereo.
import numpy as np, wave, sys, os
SR=48000; rng=np.random.default_rng(7)
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
def save(name,x):
    x=x/ (np.abs(x).max()+1e-9)*0.9
    if x.ndim==1: x=np.stack([x,x],1)
    a=(x*32767).astype(np.int16)
    with wave.open(f"{out}/{name}.wav","wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
def t(d): return np.arange(int(SR*d))/SR
def sweep_noise(d,f0,f1,peak):
    n=int(SR*d); tt=t(d); ch=[]
    for _ in range(2):
        x=rng.standard_normal(n); y=np.zeros(n); lp=0; lp2=0
        fc=f0*(f1/f0)**(tt/d)
        a=1-np.exp(-2*np.pi*fc/SR)
        for i in range(n):
            lp+=a[i]*(x[i]-lp); lp2+=a[i]*(lp-lp2); y[i]=lp-lp2
        ch.append(y)
    p=peak; env=np.where(tt/d<p,(tt/d/p)**2,(1-(tt/d-p)/(1-p))**1.6)
    return np.stack(ch,1)*env[:,None]
save("whoosh_in",sweep_noise(0.7,250,7000,0.72))
save("whoosh_out",sweep_noise(0.6,6000,250,0.3))
tt=t(0.3); f=900*np.exp(-tt*9)+260
pop=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*22)+0.25*np.sin(2*np.pi*2400*tt)*np.exp(-tt*40)
save("pop",pop)
tt=t(1.0)
ding=sum(a*np.sin(2*np.pi*fr*tt)*np.exp(-tt*dc) for fr,a,dc in [(1318.5,1,4.5),(2637,.45,6),(3951,.2,9),(1760,.25,5)])*np.minimum(tt/0.004,1)
save("ding",ding)
tt=t(0.9); f=48+90*np.exp(-tt*14)
thump=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*5.5)
nz=rng.standard_normal(len(tt)); lp=0; b=np.zeros(len(tt))
for i in range(len(tt)): lp+=0.08*(nz[i]-lp); b[i]=lp
hit=thump+0.5*b*np.exp(-tt*18)
save("hit",hit)
tt=t(0.4); f=240-110*(tt/0.4); no=np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-tt*6)*np.minimum(tt/0.01,1)
save("no",no)
