import numpy as np, cv2, subprocess, sys, os, time, json, math
sys.path.insert(0,'.')
from rvmlib import read_frames, matte_fg
from refine import Refiner
from look import relight
from tl2 import TL, T0, TOTAL
SRC='/tmp/ust/1203.mp4'; W,H=1080,1920; FPS=30
ZB=1.32; AX,AY=350,1255
def ease(x): x=min(max(x,0.0),1.0); return 0.5-0.5*math.cos(math.pi*x)
# ---- pelan zum: tahan + tolak perlahan, peralihan lembut di sempadan ayat ----
_d=json.load(open('/tmp/ust/stt_med.json'))
def src_to_out(ts):
    for s in TL:
        if s['s0']-1e-6<=ts<=s['s1']+1e-6: return s['o0']+ts-s['s0']
    return None
KEYS=[]; last=-99
CYC=[1.00,1.09,1.15,1.03,1.12,1.00,1.07,1.14]
for sg in _d:
    o=src_to_out(sg['start'])
    if o is None: continue
    if o-last>=6.5: KEYS.append(o); last=o
KEYS=[T0]+[k for k in KEYS if k>T0+1]
ZK=[CYC[i%len(CYC)] for i in range(len(KEYS))]
def zoom_mult(t):
    n=len(KEYS)
    i=max(i for i in range(n) if KEYS[i]<=t) if t>=KEYS[0] else 0
    z=ZK[i]
    if i+1<n:
        z=z+0.012*(t-KEYS[i])/(KEYS[i+1]-KEYS[i])          # tolak perlahan
        u=(t-(KEYS[i+1]-1.4))/1.4
        if u>0: z=z+(ZK[i+1]-z)*ease(u)                    # peralihan ke kunci seterusnya
    return z
def zoom_warp(img,z):
    z=ZB*z; M=np.float32([[z,0,AX-z*AX],[0,z,AY-z*AY]])
    out=cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    bl=cv2.GaussianBlur(out,(0,0),1.6); return np.clip(out+0.30*(out-bl),0,1)
def render_chunk(n0,n1,out):
    """bingkai output n0..n1 (indeks global pada 30fps, masa output = n/30)"""
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-',
      '-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    st=time.time(); n=n0
    while n<n1:
        t=n/FPS
        sg=[s for s in TL if round(s['o0']*FPS)<=n<round(s['o1']*FPS)][0]
        a=max(n,int(round(sg['o0']*FPS))); b=min(n1,int(round(sg['o1']*FPS)))
        ts=sg['s0']+(a/FPS-sg['o0'])
        warm=read_frames(SRC,max(ts-18/FPS,0),18); _,_,state=matte_fg(warm); R=Refiner()
        fr=read_frames(SRC,ts,b-a); al,fg,state=matte_fg(fr,state)
        for i in range(len(fr)):
            s=cv2.resize(fr[i],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255.
            af,ff=R(s,al[i],fg[i]); o=relight(s,af,ff)
            o=zoom_warp(o,zoom_mult((a+i)/FPS))
            p.stdin.write((np.clip(o,0,1)*255).astype(np.uint8).tobytes())
        n=b; print(f"{out} {n}/{n1} ({time.time()-st:.0f}s)",flush=True)
    p.stdin.close(); p.wait()
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='--chunk':
        render_chunk(int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]); sys.exit(0)
    CH=150; N0=int(round(T0*FPS)); N1=int(round(TOTAL*FPS)); os.makedirs('chunks3',exist_ok=True)
    a=N0; k=0
    while a<N1:
        b=min(a+CH,N1); f=f'chunks3/c{k:02d}.mp4'
        if not os.path.exists(f.replace('.mp4','.done')):
            for tr in range(4):
                try:
                    subprocess.run([sys.executable,'story_base.py','--chunk',str(a),str(b),f],timeout=700,check=True); break
                except Exception as e: print('RETRY',f,tr,e,flush=True)
            else: raise SystemExit('FAILED '+f)
            open(f.replace('.mp4','.done'),'w').write('ok')
        a=b; k+=1
    print('ALLDONE')
