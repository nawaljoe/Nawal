import numpy as np, cv2, subprocess, sys
sys.path.insert(0,'.')
from render4 import *
from rvmlib import read_frames, matte_fg
from refine import Refiner
QD=2.6; T0=23.0
s100,a100=grab(100); corr=Corrector(s100,a100)
Zf=ZF.astype(np.float32)/255.
bgs=[]
for i in range(int(round(QD*30))):
    u=i/30./QD; f=crop_916(Zf,410,lerp(1.12,1.24,ease(u)),cy=192)
    g=f.mean(2,keepdims=True); f=(g+(f-g)*0.8)*0.55
    bgs.append(cv2.GaussianBlur(f.astype(np.float32),(0,0),9))
warm=read_frames(SRC,T0-18/30,18); _,_,st=matte_fg(warm)
n=len(bgs); fr=read_frames(SRC,T0,n); al,fg,st=matte_fg(fr,st); R=Refiner()
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','qseg.mp4'],stdin=subprocess.PIPE)
for i in range(n):
    s=cv2.resize(fr[i],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255.
    af,ff=R(s,al[i],fg[i]); z=lerp(1.02,1.09,ease(i/30./QD))
    s2,a2,dm=place_ustazah(corr(ff),af,z)
    base=bgs[i]
    img=cinematic(compose_ustazah(base,s2,a2,dm),warm=0,seed=i)
    t=i/30.
    blit(img,'qpill',pop_scale(t)); blit(img,'qcap',0.92+0.08*min(t/0.1,1),1.0)
    if t<0.07: img=np.clip(img+0.55*(1-t/0.07),0,1)
    blit(img,'credit'); img=np.clip(overlay_brand(img),0,1)
    p.stdin.write((img*255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
ff=cv2.VideoCapture('qseg.mp4')
for k in (10,40,70):
    ff.set(1,k); ok,f=ff.read(); cv2.imwrite(f'q_{k}.png',cv2.resize(f,(360,640)))
cv2.imwrite('q_sheet.png',np.hstack([cv2.imread(f'q_{k}.png') for k in (10,40,70)]))
