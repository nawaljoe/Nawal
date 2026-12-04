import numpy as np, subprocess, wave, sys, json
sys.path.insert(0,'.')
from tl2 import TL,T0,TOTAL
from scipy.signal import butter,lfilter
SR=48000; HD=5.4; QD=2.6; GD=1.05
rng=np.random.default_rng(5)
def rd(p,stereo=False):
    w=wave.open(p); d=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    return d.reshape(-1,2) if stereo else d
def sv(p,x,ch=1):
    w=wave.open(p,'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
v=rd('voice_proc.wav'); N=int(TOTAL*SR)+SR
voice=np.zeros(N,np.float32); FD=int(0.012*SR)
for s in TL:
    a=v[int(s['s0']*SR):int(s['s1']*SR)].copy(); a[:FD]*=np.linspace(0,1,FD); a[-FD:]*=np.linspace(1,0,FD)
    i=int(s['o0']*SR); voice[i:i+len(a)]+=a
ref=np.sqrt(np.mean(voice[int(50*SR):int(60*SR)]**2))+1e-9
subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','588.0','-t',str(HD),'-i','/tmp/ep/ep.mp4','-vn','-ac','1','-ar',str(SR),'-af','highpass=f=70','hook_ep.wav'],check=True)
hk=rd('hook_ep.wav'); hk=hk*(ref/(np.sqrt(np.mean(hk**2))+1e-9)); F=int(0.02*SR); hk[:F]*=np.linspace(0,1,F); hk[-F:]*=np.linspace(1,0,F)
voice[:len(hk)]+=hk
q=v[int(23.0*SR):int(25.45*SR)].copy(); q[:FD]*=np.linspace(0,1,FD); q[-int(0.05*SR):]*=np.linspace(1,0,int(0.05*SR))
i0=int((HD+0.12)*SR); voice[i0:i0+len(q)]+=q*1.15
# ---- SFX ----
sfx=np.zeros(N,np.float32)
def env(n,att,dec): t=np.arange(n)/SR; return np.minimum(t/att,1)*np.exp(-t/dec)
def put(x,t,g=1.0): i=int(t*SR); sfx[i:i+len(x)]+=x[:N-i]*g
def slap():
    n=int(0.5*SR); nz=rng.standard_normal(n)
    b,a=butter(2,[1500/(SR/2),9000/(SR/2)],'band'); crack=lfilter(b,a,nz)*env(n,0.001,0.035)
    b,a=butter(2,[200/(SR/2),700/(SR/2)],'band'); body=lfilter(b,a,nz)*env(n,0.002,0.09)
    return (crack*0.9+body*0.5)*0.9
def bass(f0=62,dur=1.4,g=0.9):
    n=int(dur*SR); t=np.arange(n)/SR; f=f0*(1+1.8*np.exp(-t/0.06)); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.004,0.35)*g
def whoosh(dur=0.7,g=0.5):
    n=int(dur*SR); nz=rng.standard_normal(n); t=np.linspace(0,1,n); y=np.zeros(n)
    for k in range(6):
        c=300*(2**(k*0.9)); w=lfilter(*butter(2,[c/(SR/2),min(c*1.6,SR/2-1)/(SR/2)],'band'),nz)
        y+=w*np.exp(-((t-0.65)**2)/(2*0.2**2))*(1/(k+1)**0.3)
    y*=np.sin(np.pi*t)**1.5; return y/np.abs(y).max()*g
def pop():
    n=int(0.12*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(520-1800*t)*t)*np.exp(-t/0.03)*0.5
put(whoosh(0.4,0.18),0.0); put(slap()*0.8,2.62); put(bass(55,1.6,0.85),HD); put(whoosh(0.5,0.4),HD+QD-0.35)
bp_=subprocess.run(['ffmpeg','-v','error','-t',str(GD),'-i','/tmp/refv/a.wav','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
bp=np.frombuffer(bp_,np.int16).astype(np.float32)/32768*0.30; bp[:int(0.005*SR)]*=np.linspace(0,1,int(0.005*SR)); put(bp,HD+QD)
for s in TL[1:]: put(whoosh(0.45,0.12),s['o0']-0.30)
import overlay as O
for s in O.SCN: put(pop(),s['o0']+0.05,0.6)      # bunyi 'pop' halus apabila grafik muncul
L=int(TOTAL*SR); voice=voice[:L]; sfx=sfx[:L]
sv('voice_only7.wav',voice); sv('sfx7.wav',sfx)
# ---- muzik: seruling 0.6x, ulang+silang pudar, dakap dengan suara ----
m=rd('/tmp/mus/slow.wav',True); X=int(3*SR); seg=m.copy()
bed=seg
while len(bed)<int((TOTAL-T0+4)*SR):
    f=np.linspace(0,1,X)[:,None]; bed=np.vstack([bed[:-X],bed[-X:]*(1-f)+seg[:X]*f,seg[X:]])
bed=bed[:int((TOTAL-T0)*SR)]
n=len(bed); t=np.arange(n)/SR
fade=np.minimum(t/2.5,1)*np.minimum((t[-1]-t)/4.0,1); bed=bed*fade[:,None]
full=np.zeros((L,2),np.float32); full[int(T0*SR):int(T0*SR)+n]=bed[:L-int(T0*SR)]
ev=np.abs(voice); b,a=butter(1,3.0/(SR/2)); ev=lfilter(b,a,ev)
duck=1-0.62*np.clip(ev/0.035,0,1); duck=lfilter(*butter(1,2.0/(SR/2)),duck)
full=full*duck[:,None]*2.8
sv('bed7.wav',full.reshape(-1),2)
print('ok',TOTAL)
