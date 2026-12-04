import numpy as np, cv2, subprocess, sys, time
from render4 import *
from rvmlib import read_frames, matte_fg, init_state
from refine import Refiner
FPS=30
def render_range(t0,t1,out,corr,audio=None):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-',
      '-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    n0,n1=int(round(t0*FPS)),int(round(t1*FPS)); st=time.time()
    # hook (tanpa matting)
    n=n0
    while n<n1 and n/FPS<HOOK:
        p.stdin.write(render_frame(n/FPS,None,None,corr,seed=n).tobytes()); n+=1
    # segmen ustazah: matting berantai + penapis halus, per segmen
    for sg in TL:
        a,b=int(round(sg['o0']*FPS)),int(round(sg['o1']*FPS))
        if b<=n or a>=n1: continue
        a=max(a,n); b=min(b,n1)
        R=Refiner(); state=None; CH=90
        # pemanas: 18 frame sebelum julat (untuk keadaan berulang RVM)
        ts0=sg['s0']+(a/FPS-sg['o0'])
        warm=read_frames(SRC,max(ts0-18/FPS,0),18); _,_,state=matte_fg(warm)
        for c0 in range(a,b,CH):
            c1=min(c0+CH,b); ts=sg['s0']+(c0/FPS-sg['o0'])
            fr=read_frames(SRC,ts,c1-c0); al,fg,state=matte_fg(fr,state)
            for i in range(len(fr)):
                s=cv2.resize(fr[i],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255.
                af,ff=R(s,al[i],fg[i])
                p.stdin.write(render_frame((c0+i)/FPS,ff,af,corr,seed=c0+i).tobytes())
            print(f"{sg['name']} {c1}/{b} ({time.time()-st:.0f}s)",flush=True)
        n=b
    p.stdin.close(); p.wait()
if __name__=='__main__':
    s100,a100=grab(100); corr=Corrector(s100,a100)
    render_range(float(sys.argv[1]),float(sys.argv[2]),sys.argv[3],corr)
