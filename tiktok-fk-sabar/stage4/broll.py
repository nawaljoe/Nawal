import numpy as np, cv2, subprocess, sys
sys.path.insert(0,'.')
from lib4 import *
from render4 import active_caption
EP='/tmp/ep/ep.mp4'
# (mula_out, tamat_out, masa_sumber_episod, fokus_x)
WIN=[(6.55,7.55,535.0),(10.05,11.05,531.0),(12.4,14.5,539.0),(15.55,16.55,581.0),(20.4,21.5,561.0),(22.55,23.55,545.0),
 (25.3,27.4,590.6),(30.2,32.2,580.0),(38.8,40.9,566.0),(45.55,46.55,560.0),(50.6,52.1,547.0),(57.55,58.45,568.0),
 (65.4,67.3,563.0),(71.05,71.95,552.0),(75.05,75.95,562.0)]
def still(ts):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(ts),'-i',EP,'-frames:v','1','/tmp/ep/_s.png'],check=True)
    f=cv2.imread('/tmp/ep/_s.png')[438:842,0:720].copy()
    m=np.zeros(f.shape[:2],np.uint8); m[22:92,580:716]=255; m=cv2.dilate(m,np.ones((5,5),np.uint8))
    f=cv2.inpaint(f,m,4,cv2.INPAINT_TELEA)[0:330]
    return cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.
STILLS=[still(w[2]) for w in WIN]
CW,CH=984,451
def rr_mask(w,h,r):
    m=np.zeros((h,w),np.float32); cv2.rectangle(m,(r,0),(w-r,h),1,-1); cv2.rectangle(m,(0,r),(w,h-r),1,-1)
    for x,y in ((r,r),(w-r,r),(r,h-r),(w-r,h-r)): cv2.circle(m,(x,y),r,1,-1)
    return cv2.GaussianBlur(m,(0,0),1.0)
RM=rr_mask(CW,CH,26)
def card_layer(st,u,pop):
    """u 0..1 sepanjang tetingkap (Ken Burns); pop = skala kad"""
    z=1.0+0.08*u; h,w=st.shape[:2]; cw,ch=w/z,h/z
    M=np.float32([[CW/cw,0,-(w-cw)/2*CW/cw],[0,CH/ch,-(h-ch)/2*CH/ch]])
    im=cv2.warpAffine(st,M,(CW,CH),flags=cv2.INTER_CUBIC)
    bl=cv2.GaussianBlur(im,(0,0),1.5); im=np.clip(im+0.4*(im-bl),0,1)
    im=cinematic(im,0,3,grain=0.006,vig=0.12) if False else im
    g=im.mean(2,keepdims=True); im=g+(im-g)*0.9; im=np.clip(im*0.96,0,1)
    return im
def make(base,t,k,wi):
    """base: bingkai utama (float RGB) ; k: 0..1 kekuatan cutaway"""
    t0,t1,_=WIN[wi]; u=np.clip((t-t0)/(t1-t0),0,1)
    bg=cv2.GaussianBlur(base,(0,0),22)*0.38
    card=card_layer(STILLS[wi],u,1)
    pop=0.90+0.10*ease(min((t-t0)/0.25,1)) if t>=t0 else 0.90
    s=pop; cwp,chp=int(CW*s),int(CH*s)
    ci=cv2.resize(card,(cwp,chp)); rm=cv2.resize(RM,(cwp,chp))
    cx,cy=540,905; x0,y0=cx-cwp//2,cy-chp//2
    out=bg.copy()
    # bayang
    sh=np.zeros(base.shape[:2],np.float32); sh[y0+14:y0+14+chp,x0:x0+cwp]=rm; sh=cv2.GaussianBlur(sh,(0,0),26)*0.7
    out*= (1-sh)[...,None]
    # bingkai putih
    bd=6; fm=cv2.resize(rr_mask(CW+2*bd*1,CH+2*bd,30),(cwp+int(2*bd*s),chp+int(2*bd*s)))
    fx,fy=x0-int(bd*s),y0-int(bd*s); fh,fw=fm.shape
    out[fy:fy+fh,fx:fx+fw]=out[fy:fy+fh,fx:fx+fw]*(1-fm[...,None])+np.array([0.95,0.95,0.93],np.float32)*fm[...,None]
    out[y0:y0+chp,x0:x0+cwp]=out[y0:y0+chp,x0:x0+cwp]*(1-rm[...,None])+ci*rm[...,None]
    return base*(1-k)+out*k
def decorate(img,t):
    sg=seg_at(t); ts=sg['s0']+(t-sg['o0'])
    if sg['name']=='S3b': blit(img,'t_sabar',1.0)
    if sg['name']=='S5' and 112.0<=ts<117.5: blit(img,'t_zalim',1.0)
    if sg['name']=='S7': blit(img,'t_help',1.0)
    if sg['name']=='S6' and 142.72<=ts<144.9: blit(img,'arab',1.0)
    c=active_caption(t)
    if c and c[0] is not None:
        i,u=c; blit(img,f'cap{i:02d}',0.92+0.08*min(u/0.1,1),1.0)
    blit(img,'credit'); return overlay_brand(img)
if __name__=='__main__':
    src='main_silent.mp4'; cap=cv2.VideoCapture(src); n=int(cap.get(7))
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-',
      '-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','main_broll.mp4'],stdin=subprocess.PIPE)
    FD=0.18
    for i in range(n):
        ok,f=cap.read()
        if not ok: break
        t=i/30.; wi=None
        for j,(a,b,_) in enumerate(WIN):
            if a-FD<=t<=b+FD: wi=j
        if wi is not None:
            a,b,_=WIN[wi]; k=min(1,(t-(a-FD))/FD,(b+FD-t)/FD); k=k*k*(3-2*k)
            base=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.
            # cutaway: simpan sari kata & jenama dari bingkai asal; bahagian atas (kad) sahaja diganti
            out=make(base,t,1.0,wi)
            out=decorate(out,t)           # sari kata, kredit, jenama di atas B-roll
            out=base*(1-k)+np.clip(out,0,1)*k
            f=cv2.cvtColor((np.clip(out,0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR)
        p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()
