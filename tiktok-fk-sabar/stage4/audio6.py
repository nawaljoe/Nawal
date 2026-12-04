import numpy as np, subprocess, wave, sys
sys.path.insert(0,'.')
from lib4 import TL,HOOK,FREEZE0,ISLAM_T
D=2.85
QD=2.6
for _s in TL: _s['o0']+=D; _s['o1']+=D
def src_to_out(x):
    return [s["o0"]+x-s["s0"] for s in TL if s["s0"]<=x<=s["s1"]][0]
SR=48000
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/ust/1203.mp4','-vn','-ac','1','-ar',str(SR),
 '-af','highpass=f=85,afftdn=nr=18:nf=-35:tn=1,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=280:t=q:w=1:g=-3,equalizer=f=550:t=q:w=1.2:g=-1.5,equalizer=f=3500:t=q:w=1.2:g=3.5,highshelf=f=10500:g=2.2,deesser=i=0.35,acompressor=threshold=-24dB:ratio=3.2:attack=6:release=140:makeup=5,alimiter=limit=0.9',
 'voice_proc.wav'],check=True)
def rd(p):
    w=wave.open(p); d=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; return d
v=rd('voice_proc.wav')
total=TL[-1]['o1']; N=int(total*SR)+SR
out=np.zeros(N,np.float32); rng=np.random.default_rng(5)
FD=int(0.012*SR)
for s in TL:
    a=v[int(s['s0']*SR):int(s['s1']*SR)].copy()
    a[:FD]*=np.linspace(0,1,FD); a[-FD:]*=np.linspace(1,0,FD)
    i=int(s['o0']*SR); out[i:i+len(a)]+=a
# audio hook dari episod asal (suara pelakon), 588.0-591.5s
subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','588.0','-t','3.5','-i','/tmp/ep/ep.mp4','-vn','-ac','1','-ar',str(SR),'-af','highpass=f=70','hook_ep.wav'],check=True)
hk=rd('hook_ep.wav')
ref=np.sqrt(np.mean(out[int(50*SR):int(60*SR)]**2))+1e-9   # aras purata suara ustazah
hk=hk*(ref/(np.sqrt(np.mean(hk**2))+1e-9))*1.0
F=int(0.02*SR); hk[:F]*=np.linspace(0,1,F); hk[-F:]*=np.linspace(1,0,F)
out[:len(hk)]+=hk
q=v[int(23.0*SR):int(25.52*SR)].copy(); F2=int(0.012*SR); q[:F2]*=np.linspace(0,1,F2); q[-int(0.04*SR):]*=np.linspace(1,0,int(0.04*SR))
i0=int((FREEZE0+0.12)*SR); out[i0:i0+len(q)]+=q*1.15
voice=out.copy()
out[:]=0
def env(n,att,dec,sr=SR):
    t=np.arange(n)/sr; return np.minimum(t/att,1)*np.exp(-t/dec)
def put(x,t):
    i=int(t*SR); out[i:i+len(x)]+=x[:len(out)-i]
def slap():
    n=int(0.5*SR); nz=rng.standard_normal(n)
    from scipy.signal import butter,lfilter
    b,a=butter(2,[1500/(SR/2),9000/(SR/2)],'band'); crack=lfilter(b,a,nz)*env(n,0.001,0.035)
    b,a=butter(2,[200/(SR/2),700/(SR/2)],'band'); body=lfilter(b,a,nz)*env(n,0.002,0.09)
    return (crack*0.9+body*0.5)*0.9
def bass(f0=62,dur=1.4,g=0.9):
    n=int(dur*SR); t=np.arange(n)/SR; f=f0*(1+1.8*np.exp(-t/0.06))
    ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*env(n,0.004,0.35)*g
def whoosh(dur=0.7,up=True,g=0.5):
    from scipy.signal import butter,lfilter
    n=int(dur*SR); nz=rng.standard_normal(n); t=np.linspace(0,1,n); y=np.zeros(n)
    for k in range(6):
        c=300*(2**(k*0.9)); w=lfilter(*butter(2,[c/(SR/2),min(c*1.6,SR/2-1)/(SR/2)],'band'),nz)
        sweep=np.exp(-((t-(0.65 if up else 0.35))**2)/(2*0.2**2)); y+=w*sweep*(1/(k+1)**0.3)
    y*=np.sin(np.pi*np.clip(t,0,1))**1.5; return y/np.abs(y).max()*g
put(whoosh(0.4,True,0.18),0.0)
put(slap()*0.8,2.62)
put(bass(55,1.6,0.85),FREEZE0)
put(whoosh(0.5,True,0.4),FREEZE0+QD-0.35)
subprocess.run(['ffmpeg','-y','-loglevel','error','-t','1.05','-i','/tmp/refv/a.wav','-ac','1','-ar',str(SR),'beep.wav'],check=True)
bp=rd('beep.wav')*0.30; bp[:int(0.005*SR)]*=np.linspace(0,1,int(0.005*SR)); put(bp,FREEZE0+QD)
put(bass(50,1.5,0.8),src_to_out(ISLAM_T)-0.03)
for s in TL[1:]:
    put(whoosh(0.45,True,0.2),s['o0']-0.30)
L=int(total*SR); sfx=out[:L].copy(); out=voice[:L]
def sv(p,x):
    w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
sv('sfx.wav',sfx); sv('voice_only.wav',voice[:L])
w=wave.open('mix_raw.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close()
print(total)
