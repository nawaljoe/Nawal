import numpy as np, cv2, time
from rvmlib import *
SRC='/tmp/ust/1203.mp4'
z=cv2.cvtColor(cv2.imread('zara.png'),cv2.COLOR_BGR2RGB)          # 720x404
# --- latar penuh: versi sama diperbesar, kabur & gelap (isi ruang kosong)
h,w=z.shape[:2]; sc=1920/h; big=cv2.resize(z,(int(w*sc),1920),interpolation=cv2.INTER_CUBIC)
x0=(big.shape[1]-1080)//2+120; big=big[:,x0:x0+1080]
bgfull=(cv2.GaussianBlur(big,(0,0),22)*0.38).astype(np.uint8)
# --- klip drama KECIL: lebar penuh 1080 x 607 (1.5x, masih tajam), letak di bahagian atas
clip=cv2.resize(z,(1080,607),interpolation=cv2.INTER_CUBIC)
clip=(clip*0.72).astype(np.float32)                                  # gelap ~28%
yy,xx=np.mgrid[0:607,0:1080]; r=np.sqrt(((xx-540)/540)**2+((yy-303)/303)**2)
clip*= (1-0.35*np.clip(r-0.6,0,1))[...,None]                         # vignette
top=225                                                              # bawah overlay Jata/badge
fade=np.ones(607,np.float32); fade[:70]=np.linspace(0,1,70); fade[-170:]=np.linspace(1,0,170)  # lebur atas & bawah
base=bgfull.astype(np.float32)
base[top:top+607]=base[top:top+607]*(1-fade[:,None,None])+clip*fade[:,None,None]
# gradient gelap di bawah supaya ustazah "berpijak"
g=np.ones(1920,np.float32); g[1100:]=np.linspace(1,0.55,820); base*=g[:,None,None]
base=base.astype(np.uint8)
SC=1.0; ANCH=(540,1805); DROP=125                                    # besarkan + turunkan supaya tepi mask potong keluar frame
rows=[]
for t in (45,100,160):
    fr=read_frames(SRC,t-0.5,15); al,_=matte(fr)
    a=cv2.resize(np.clip(al[-1],0,1),(1080,1920),interpolation=cv2.INTER_CUBIC)
    a=cv2.erode(a,np.ones((3,3),np.uint8)); a=cv2.GaussianBlur(a,(0,0),1.2)
    src=cv2.resize(fr[-1],(1080,1920),interpolation=cv2.INTER_CUBIC)
    M=np.float32([[SC,0,ANCH[0]-SC*ANCH[0]],[0,SC,ANCH[1]+DROP-SC*ANCH[1]]])
    src2=cv2.warpAffine(src,M,(1080,1920),flags=cv2.INTER_CUBIC)
    a2=cv2.warpAffine(a,M,(1080,1920),flags=cv2.INTER_CUBIC)
    # bayang lembut
    sh=cv2.GaussianBlur(np.roll(a2,12,axis=0),(0,0),18)*0.55
    comp=base.astype(np.float32)*(1-sh[...,None])
    comp=src2*a2[...,None]+comp*(1-a2[...,None])
    rows.append(comp.astype(np.uint8))
out=np.hstack(rows); out=cv2.resize(out,(out.shape[1]//2,out.shape[0]//2),interpolation=cv2.INTER_AREA)
cv2.imwrite('prev_layout2.png',cv2.cvtColor(out,cv2.COLOR_RGB2BGR))
