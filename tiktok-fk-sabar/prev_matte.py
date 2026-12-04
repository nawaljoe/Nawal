import numpy as np, cv2, time, subprocess
from rvmlib import *
SRC='/tmp/ust/1203.mp4'
# latar: freeze frame Zara dari klip D1 v2
bg=cv2.imread('/tmp/claude-0/s/163973637040/scratchpad/work/zara.png')
bg=cv2.cvtColor(bg,cv2.COLOR_BGR2RGB)
h,w=bg.shape[:2]; sc=1920/h; bg=cv2.resize(bg,(int(w*sc),1920),interpolation=cv2.INTER_CUBIC)
x0=(bg.shape[1]-1080)//2+60; bg=bg[:,x0:x0+1080]
bg=cv2.GaussianBlur(bg,(0,0),9); bg=(bg*0.62).astype(np.uint8)
rows=[]
for t in (45,100,160):
    t0=t-0.5
    fr=read_frames(SRC,t0,15,fps=30); s=time.time()
    al,_=matte(fr); print(t,'matting 15 frames',round(time.time()-s,1),'s',flush=True)
    a=cv2.resize(al[-1],(1080,1920),interpolation=cv2.INTER_CUBIC)
    a=np.clip(a,0,1)
    src=cv2.resize(fr[-1],(1080,1920),interpolation=cv2.INTER_CUBIC)
    comp=(src*a[...,None]+bg*(1-a[...,None])).astype(np.uint8)
    m=cv2.cvtColor((a*255).astype(np.uint8),cv2.COLOR_GRAY2RGB)
    rows.append(np.hstack([src,m,comp]))
big=np.vstack(rows); big=cv2.resize(big,(big.shape[1]//3,big.shape[0]//3),interpolation=cv2.INTER_AREA)
cv2.imwrite('prev_matte.png',cv2.cvtColor(big,cv2.COLOR_RGB2BGR))
