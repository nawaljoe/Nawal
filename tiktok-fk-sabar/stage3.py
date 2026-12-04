import numpy as np, cv2
from rvmlib import *
from grade import *
SRC='/tmp/ust/1203.mp4'
z=cv2.cvtColor(cv2.imread('zara.png'),cv2.COLOR_BGR2RGB)
def build_base(warm=0.0):
    h,w=z.shape[:2]; sc=1920/h; big=cv2.resize(z,(int(w*sc),1920),interpolation=cv2.INTER_CUBIC)
    x0=(big.shape[1]-1080)//2+120; big=big[:,x0:x0+1080]
    bgfull=(cv2.GaussianBlur(big,(0,0),22)*0.38).astype(np.float32)
    clip=cv2.resize(z,(1080,607),interpolation=cv2.INTER_CUBIC).astype(np.float32)*0.72
    yy,xx=np.mgrid[0:607,0:1080]; r=np.sqrt(((xx-540)/540)**2+((yy-303)/303)**2); clip*=(1-0.35*np.clip(r-0.6,0,1))[...,None]
    top=225; fade=np.ones(607,np.float32); fade[:70]=np.linspace(0,1,70); fade[-170:]=np.linspace(1,0,170)
    base=bgfull; base[top:top+607]=base[top:top+607]*(1-fade[:,None,None])+clip*fade[:,None,None]
    g=np.ones(1920,np.float32); g[1100:]=np.linspace(1,0.55,820); base*=g[:,None,None]
    base=base/255.
    if warm>0:   # latar beransur cerah & hangat (segmen penutup)
        base=np.clip(base*np.array([1+0.35*warm,1+0.22*warm,1+0.02*warm],np.float32)+0.05*warm,0,1)
    return base
def grab(t):
    fr=read_frames(SRC,t-0.5,15); al,_=matte(fr)
    a=cv2.resize(np.clip(al[-1],0,1),(1080,1920),interpolation=cv2.INTER_CUBIC)
    a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3),np.uint8)),(0,0),1.2)
    s=cv2.resize(fr[-1],(1080,1920),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255.
    return s,a
def place(img,a,DROP=125):
    M=np.float32([[1,0,0],[0,1,DROP]]); return cv2.warpAffine(img,M,(1080,1920),flags=cv2.INTER_CUBIC),cv2.warpAffine(a,M,(1080,1920),flags=cv2.INTER_CUBIC)
def compose(base,s2,a2):
    sh=cv2.GaussianBlur(np.roll(a2,12,axis=0),(0,0),18)*0.55
    return s2*a2[...,None]+base*(1-sh[...,None])*(1-a2[...,None])
ref=z.astype(np.float32)/255.
rows_b,rows_a=[],[]
for t,warm in ((45,0.0),(100,0.0),(180,1.0)):
    s,a=grab(t); base=build_base(0)           # BEFORE: tanpa pembetulan
    b=compose(base,*place(s,a))
    sc,info=correct_ustazah(s,a,ref); print(t,'skin sebelum',skin_report(s,a),'| selepas',skin_report(sc,a),info,flush=True)
    base2=build_base(warm)
    af=cinematic(compose(base2,*place(sc,a)),warm=warm*0.6,seed=t)
    rows_b.append(b); rows_a.append(af)
def row(imgs): return np.hstack([cv2.resize(i,(540,960),interpolation=cv2.INTER_AREA) for i in imgs])
out=np.vstack([row(rows_b),row(rows_a)])
cv2.imwrite('prev_grade_before_after.png',cv2.cvtColor((np.clip(out,0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR))
