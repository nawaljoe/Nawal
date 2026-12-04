import numpy as np, cv2, sys
from render4 import *
s100,a100=grab(100); corr=Corrector(s100,a100)
shots=[('hook 0.0s',0.0,None),('hook 0.7s (ayun)',0.7,None),('hook 1.0s',1.0,None),('freeze+teks 1.5s',1.5,None),
       ('peralihan 2.1s',2.1,('S2',78.9)),('S2 "Islam tak ajar" zum',None,('S2',82.9)),('S3b teks SABAR',None,('S3b',67.4)),
       ('flash tampar',FLASH_T0+0.45,'F'),('S5 teks zalim',None,('S5',113.8)),('S6 hadith Arab',None,('S6',143.6)),('S7 bantuan (hangat)',None,('S7',181.8))]
tiles=[]
for lab,t,sp in shots:
    if sp is None or sp=='F':
        ts=out_to_src(t) if t>=HOOK else 100.0
    else: ts=sp[1]; t=src_to_out(sp[0],ts)
    src,a=grab(ts); img=render_frame(t,src,a,corr,seed=int(t*30))
    cv2.putText(img,lab,(20,1860),0,1.2,(255,255,0),3) if False else None
    tiles.append(img); cv2.imwrite(f'pv_{len(tiles):02d}.png',cv2.cvtColor(img,cv2.COLOR_RGB2BGR)); print(lab,round(t,2),flush=True)
def sheet(ims,cols):
    ims=[cv2.resize(i,(432,768),interpolation=cv2.INTER_AREA) for i in ims]
    while len(ims)%cols: ims.append(np.zeros_like(ims[0]))
    return np.vstack([np.hstack(ims[r:r+cols]) for r in range(0,len(ims),cols)])
cv2.imwrite('prev_stage4_a.png',cv2.cvtColor(sheet(tiles[:6],6),cv2.COLOR_RGB2BGR))
cv2.imwrite('prev_stage4_b.png',cv2.cvtColor(sheet(tiles[6:],5),cv2.COLOR_RGB2BGR))
# safe-zone
t=src_to_out('S4b',99.5); src,a=grab(99.5); g=render_frame(t,src,a,corr,guides=True)
cv2.imwrite('prev_safezone.png',cv2.cvtColor(cv2.resize(g,(540,960),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR))
