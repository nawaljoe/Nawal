import numpy as np, cv2, subprocess, math
from rvmlib import *
SRC='/tmp/ust/1203.mp4'; T0=100.0; N=240; FPS=30
exec(open('prev_matte2.py').read().split("SC=1.0")[0].split("SRC='/tmp/ust/1203.mp4'")[1])   # guna semula latar `base`
def ease(x): return 0.5-0.5*math.cos(math.pi*min(max(x,0),1))        # cosine ease in-out
KEYS=[(0,1.00),(1.0,1.00),(3.0,1.13),(5.0,1.13),(7.0,1.02),(8.0,1.02)]  # (saat, skala)
def scale_at(t):
    for (t0,s0),(t1,s1) in zip(KEYS,KEYS[1:]):
        if t0<=t<=t1: return s0+(s1-s0)*ease((t-t0)/(t1-t0)) if t1>t0 else s1
    return KEYS[-1][1]
fr=read_frames(SRC,T0-0.5,N+15); al,_=matte(fr)                      # 15 frame pemanas state RVM
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-',
  '-vf','scale=720:1280','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','zoom_test.mp4'],stdin=subprocess.PIPE)
cx,cy=540,1920-0; DROP=125
for i in range(15,N+15):
    t=(i-15)/FPS; SC=scale_at(t)
    a=cv2.resize(np.clip(al[i],0,1),(1080,1920),interpolation=cv2.INTER_CUBIC)
    a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3),np.uint8)),(0,0),1.2)
    src=cv2.resize(fr[i],(1080,1920),interpolation=cv2.INTER_CUBIC)
    # skala dari titik bawah-tengah frame: tapak kekal di bawah
    M=np.float32([[SC,0,cx-SC*cx],[0,SC,(cy)-SC*cy+DROP]])
    s2=cv2.warpAffine(src,M,(1080,1920),flags=cv2.INTER_CUBIC); a2=cv2.warpAffine(a,M,(1080,1920),flags=cv2.INTER_CUBIC)
    sh=cv2.GaussianBlur(np.roll(a2,12,axis=0),(0,0),18)*0.55
    comp=base.astype(np.float32)*(1-sh[...,None]); comp=s2*a2[...,None]+comp*(1-a2[...,None])
    p.stdin.write(comp.astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
