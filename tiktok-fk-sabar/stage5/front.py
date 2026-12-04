import numpy as np, cv2, subprocess, sys, math
sys.path.insert(0,'.')
from rvmlib import read_frames, matte_fg
from refine import Refiner
from look import grade_subject, VIGN
import hook2
from grade import cinematic
from lib4 import blit, overlay_brand, pop_scale
from story_base import zoom_warp
W,H=1080,1920
def ease(x): x=min(max(x,0.0),1.0); return 0.5-0.5*math.cos(math.pi*x)
NH,NQ,NG=162,78,32
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p','front.mp4'],stdin=subprocess.PIPE)
def out(img): p.stdin.write((np.clip(img,0,1)*255).astype(np.uint8).tobytes())
# ---- A. hook ----
last=None
for i in range(NH):
    o=cinematic(hook2.hook_img(i).astype(np.float32),0,i,grain=0.008,vig=0.15)
    o=np.clip(o,0,1).astype(np.float32); last=o
    blit(o,'credit'); out(overlay_brand(o))
# ---- B. freeze + soalan ----
Z=last.copy()
warm=read_frames('/tmp/ust/1203.mp4',23.0-18/30,18); _,_,st=matte_fg(warm)
fr=read_frames('/tmp/ust/1203.mp4',23.0,NQ); al,fg,st=matte_fg(fr,st); R=Refiner()
bl=cv2.resize(cv2.GaussianBlur(cv2.resize(Z,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),7),(W,H),interpolation=cv2.INTER_CUBIC)
for i in range(NQ):
    t=i/30.; u=ease(t/0.45)
    zz=1+0.05*ease(t/2.6)
    bg=cv2.warpAffine(Z,np.float32([[zz,0,540*(1-zz)],[0,zz,960*(1-zz)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    blz=cv2.warpAffine(bl,np.float32([[zz,0,540*(1-zz)],[0,zz,960*(1-zz)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    bg=(bg*(1-u)+blz*u)*(1-0.42*u)
    s=cv2.resize(fr[i],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255.
    af,ff=R(s,al[i],fg[i]); sub=grade_subject(ff,af)
    # naik dari bawah + zum lembut, selaras dengan bahagian cerita
    sub_a=np.concatenate([sub,np.clip(af,0,1)[...,None] if af.ndim==2 else af],2).astype(np.float32)
    w=zoom_warp(sub_a[...,:3]*sub_a[...,3:4],1.0); wa=zoom_warp(np.repeat(sub_a[...,3:4],3,2),1.0)[...,:1]
    a=np.clip(wa*ease(t/0.3),0,1); subw=w/np.maximum(wa,1e-3)
    img=np.where(a>0,subw*a+bg*(1-a),bg)
    img=img*VIGN
    blit(img,'qpill',pop_scale(t)); blit(img,'qcap',0.92+0.08*min(t/0.1,1),1.0)
    if t<0.07: img=np.clip(img+0.55*(1-t/0.07),0,1)
    blit(img,'credit'); out(overlay_brand(np.clip(img,0,1)))
# ---- C. glitch + beep ----
R2=cv2.VideoCapture('/root/.claude/uploads/1741425c-27bc-5669-ab55-9d3ff270c175/6ca2b3eb-6769012329211687701.mp4')
for i in range(NG):
    ok,f=R2.read()
    if not ok: break
    f=cv2.resize(f,(1280,1920),interpolation=cv2.INTER_CUBIC)[:,100:1180]
    x=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.
    blit(x,'credit'); out(overlay_brand(x))
p.stdin.close(); p.wait(); print('FRONTDONE')
