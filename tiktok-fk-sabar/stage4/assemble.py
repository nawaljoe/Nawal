import numpy as np, cv2, subprocess, sys, math
sys.path.insert(0,'.')
from lib4 import *
from lib4 import ZF
from premium import premium
from grade import cinematic
D_HOOK=3.5; QD=2.6; GD=1.05
FRZ0=D_HOOK; FRZ1=FRZ0+QD; GL1=FRZ1+GD
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-',
  '-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','main_v3.mp4'],stdin=subprocess.PIPE)
def put(img): p.stdin.write(img.tobytes())
cap=cv2.VideoCapture('main_broll.mp4')
# A: klip hook 0-3.5s
for i in range(int(round(D_HOOK*30))):
    ok,f=cap.read(); put(f)
# B: freeze reaksi + soalan ustazah
Zf=ZF.astype(np.float32)/255.
for i in range(int(round(QD*30))):
    t=i/30.; u=t/QD
    f=crop_916(Zf,410,lerp(1.12,1.26,ease(u)),cy=192); g=f.mean(2,keepdims=True); f=(g+(f-g)*0.85)*0.80
    img=cinematic(f.astype(np.float32),0,i,grain=0.008,vig=0.15)
    blit(img,'hookq',pop_scale(t))
    if t<0.07: img=np.clip(img+0.55*(1-t/0.07),0,1)
    blit(img,'credit'); img=np.clip(overlay_brand(img),0,1); put(cv2.cvtColor((img*255).astype(np.uint8),cv2.COLOR_RGB2BGR))
# C: glitch bar TV + beep
R=cv2.VideoCapture('/root/.claude/uploads/1741425c-27bc-5669-ab55-9d3ff270c175/6ca2b3eb-6769012329211687701.mp4')
for i in range(int(round(GD*30))):
    ok,f=R.read()
    if not ok: break
    f=cv2.resize(f,(1280,1920),interpolation=cv2.INTER_CUBIC)[:,100:1180]
    x=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.
    blit(x,'credit'); x=np.clip(overlay_brand(x),0,1); put(cv2.cvtColor((x*255).astype(np.uint8),cv2.COLOR_RGB2BGR))
# D: ustazah + B-roll, grade premium
cap.set(1,int(round(HOOK*30)))
n=0
while True:
    ok,f=cap.read()
    if not ok: break
    x=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.
    y=premium(x); put(cv2.cvtColor((y*255).astype(np.uint8),cv2.COLOR_RGB2BGR)); n+=1
    if n%300==0: print('D',n,flush=True)
p.stdin.close(); p.wait(); print('done')
