import numpy as np, cv2
exec(open('stage3.py').read().split("ref=z.astype")[0])        # guna semula fungsi stage3 (build_base, grab, place, compose)
ref=z.astype(np.float32)/255.
DESK=np.array([(830,1305),(1080,1240),(1080,1920),(0,1920),(0,1840),(500,1795),(760,1765),(900,1752),(1000,1702),
               (1050,1622),(1046,1560),(1000,1500),(940,1440),(880,1380),(840,1332)],np.int32)
def desk_mask():
    m=np.zeros((1920,1080),np.uint8); cv2.fillPoly(m,[DESK],255)
    m=cv2.GaussianBlur(m,(0,0),2.2).astype(np.float32)/255.
    return m
DM=desk_mask()
def compose2(base,s2,a2,DROP):
    M=np.float32([[1,0,0],[0,1,DROP]])
    dm=cv2.warpAffine(DM,M,(1080,1920),flags=cv2.INTER_LINEAR,borderValue=1)   # meja kekal sehingga tepi bawah
    A=np.maximum(a2,dm)
    s2=s2*(1-0.14*dm[...,None])                                   # meja sedikit digelapkan supaya tak "pecah" terang
    sh=cv2.GaussianBlur(np.roll(A,14,axis=0),(0,0),20)*0.6
    return s2*A[...,None]+base*(1-sh[...,None])*(1-A[...,None])
DROP=40; rows=[]
for t,warm in ((45,0.0),(100,0.0),(180,1.0)):
    s,a=grab(t); sc,info=correct_ustazah(s,a,ref)
    s2,a2=place(sc,a,DROP)
    comp=compose2(build_base(warm),s2,a2,DROP)
    rows.append(cinematic(comp,warm=warm*0.6,seed=t))
out=np.hstack([cv2.resize(i,(540,960),interpolation=cv2.INTER_AREA) for i in rows])
cv2.imwrite('prev_desk.png',cv2.cvtColor((out*255).astype(np.uint8),cv2.COLOR_RGB2BGR))
