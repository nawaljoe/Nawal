import numpy as np, cv2, subprocess, sys
sys.path.insert(0,'.')
from lib4 import *
from render4 import active_caption
EP='/tmp/ep/ep.mp4'
# (mula_out, tamat_out, masa_sumber_episod, fokus_x)
WIN=[(12.4,14.5,'g03'),(25.3,27.4,'g07'),(30.2,32.2,'g08'),(38.8,40.9,'g09'),(65.4,67.3,'g13')]
def still(ts):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(ts),'-i',EP,'-frames:v','1','/tmp/ep/_s.png'],check=True)
    f=cv2.imread('/tmp/ep/_s.png')[438:842,0:720].copy()
    m=np.zeros(f.shape[:2],np.uint8); m[22:92,580:716]=255; m=cv2.dilate(m,np.ones((5,5),np.uint8))
    f=cv2.inpaint(f,m,4,cv2.INPAINT_TELEA)[0:330]
    return cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.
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
    """video ustazah dikaburkan & digelapkan supaya grafik jelas dilihat"""
    t0,t1,cid=WIN[wi]
    bg=cv2.GaussianBlur(base,(0,0),26)*0.42
    out=bg.copy(); u=t-t0
    blit(out,cid,pop_scale(u) if u<0.3 else 1.0,1.0)
    return base*(1-k)+out*k
def decorate(img,t):
    sg=seg_at(t); ts=sg['s0']+(t-sg['o0'])
    if sg['name']=='S3b': blit(img,'t_sabar',1.0)
    if sg['name']=='S5' and 112.0<=ts<117.5: blit(img,'t_zalim',1.0)
    if sg['name']=='S6' and 142.72<=ts<144.9: blit(img,'arab',1.0)
    c=active_caption(t)
    if c and c[0] is not None:
        i,u=c; blit(img,f'cap{i:02d}',0.92+0.08*min(u/0.1,1),1.0)
    blit(img,'credit'); return overlay_brand(img)
if __name__=='__main__':
    src='main_silent.mp4'; cap=cv2.VideoCapture(src); n=int(cap.get(7))
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-',
      '-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','main_broll.mp4'],stdin=subprocess.PIPE)
    FD=0.18; S7=cv2.VideoCapture('s7_nohelp.mp4')
    for i in range(n):
        ok,f=cap.read()
        if not ok: break
        if i>=2109:
            ok2,f2=S7.read()
            if ok2: f=f2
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
        elif 4.6<=t<=9.7:
            base=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.; img=base.copy(); blit(img,'nama',1.0,1.0)
            k=min(1,(t-4.6)/0.3,(9.7-t)/0.3); k=k*k*(3-2*k); out=base*(1-k)+img*k
            f=cv2.cvtColor((np.clip(out,0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR)
        p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()
