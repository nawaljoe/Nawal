import numpy as np, cv2
def box(x,r): return cv2.boxFilter(x,-1,(2*r+1,2*r+1),normalize=True,borderType=cv2.BORDER_REPLICATE)
def guided(I,p,r,eps):
    """guided filter (He et al.) pada panduan kelabu: tepi alpha mengikut tepi sebenar imej."""
    mI,mp=box(I,r),box(p,r); cov=box(I*p,r)-mI*mp; var=box(I*I,r)-mI*mI
    a=cov/(var+eps); b=mp-a*mI; return box(a,r)*I+box(b,r)
def smoothstep(x,lo,hi): t=np.clip((x-lo)/(hi-lo),0,1); return t*t*(3-2*t)
class Refiner:
    def __init__(s): s.prev=None; s.prev_gray=None
    def _edge_fix(s,src,af):
        H,W=af.shape
        # jalur tepi (~28px kedua-dua sisi kontur) pada skala separa untuk laju
        m=(af>0.5).astype(np.uint8); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(57,57))
        band=((cv2.dilate(m,k)-cv2.erode(m,k))>0).astype(np.float32); band=cv2.GaussianBlur(band,(0,0),6)
        hsv=cv2.cvtColor(np.clip(src*255,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32)
        S,V=hsv[...,1]/255.,hsv[...,2]/255.
        # (1) belakang kerusi hitam: gelap + neutral (baju biru gelap tepu tinggi, jadi dikekalkan)
        chair=smoothstep(0.26-V,0.0,0.12)*smoothstep(0.55-S,0.0,0.25)
        mh=cv2.resize(m,(W//2,H//2),interpolation=cv2.INTER_NEAREST); kh=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81))
        wide=((cv2.dilate(mh,kh)-cv2.erode(mh,kh))>0).astype(np.float32); wide=cv2.resize(cv2.GaussianBlur(wide,(0,0),8),(W,H),interpolation=cv2.INTER_LINEAR)
        chair=cv2.GaussianBlur(chair,(0,0),1.5)
        af=af*(1-0.98*chair*wide)
        # (2) licinkan kontur hanya di kawasan bukan-kulit (tudung/lengan baju), jari dikekalkan
        ycc=cv2.cvtColor(np.clip(src*255,0,255).astype(np.uint8),cv2.COLOR_RGB2YCrCb)
        skin=((ycc[...,1]>135)&(ycc[...,1]<175)&(ycc[...,2]>80)&(ycc[...,2]<125)).astype(np.float32)
        skin=cv2.GaussianBlur(cv2.dilate(skin,np.ones((25,25),np.uint8)),(0,0),8)
        sm=cv2.GaussianBlur(af,(0,0),4.0); sm=smoothstep(sm,0.28,0.72)
        # sebelah kiri (lengan/tudung): kontur dilicinkan lebih kuat
        L=np.clip((660-np.arange(W,dtype=np.float32))/120,0,1)[None,:]
        sm2=cv2.GaussianBlur(af,(0,0),10.0); sm2=smoothstep(sm2,0.38,0.62)
        sm=sm*(1-L)+sm2*L
        w=band*(1-skin)
        return af*(1-w)+sm*w
    def _solid_core(s,af):
        """bahagian dalam subjek (muka, cermin mata, tudung) dipaksa pepejal: tiada lutsinar/lubang, tepi luar kekal lembut"""
        H,W=af.shape; h2,w2=H//2,W//2
        a2=cv2.resize(af,(w2,h2),interpolation=cv2.INTER_AREA)
        m=(a2>0.15).astype(np.uint8)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
        inv=(1-m).astype(np.uint8)
        n,lab,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
        for i in range(1,n):
            x,y,w,h,area=st[i]
            if area<12000 and x>0 and y>0 and x+w<w2 and y+h<h2: m[lab==i]=1
        core=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)),borderType=cv2.BORDER_REPLICATE).astype(np.float32)
        core=cv2.GaussianBlur(core,(0,0),4)
        core=cv2.resize(core,(W,H),interpolation=cv2.INTER_LINEAR)
        return np.maximum(af,np.clip(core*1.15,0,1)**1.0*(core>0.02))
    def __call__(s,src,alpha_lo,fgr_lo,W=1080,H=1920):
        """src: float RGB 1080x1920; alpha_lo/fgr_lo: keluaran RVM 720x1280. Pulang (alpha_halus, warna_fg)."""
        a=cv2.resize(alpha_lo,(W,H),interpolation=cv2.INTER_CUBIC); a=np.clip(a,0,1)
        g=cv2.cvtColor(src,cv2.COLOR_RGB2GRAY)
        # isi lubang tudung sisi leher kiri (RVM hilang tudung kelabu di atas dinding cerah)
        m=(a>0.3).astype(np.uint8)
        cl=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81)))
        reg=np.zeros((H,W),np.float32); reg[700:1150,300:640]=1; reg=cv2.GaussianBlur(reg,(0,0),15)
        add=cv2.GaussianBlur(((cl>0)&(m==0)).astype(np.float32),(0,0),3)*reg
        a=np.maximum(a,add)
        # guided filter pada 1/2 skala (laju), kemudian naik semula
        h2,w2=H//2,W//2
        af=guided(cv2.resize(g,(w2,h2),interpolation=cv2.INTER_AREA),cv2.resize(a,(w2,h2),interpolation=cv2.INTER_AREA),6,2e-4)
        af=np.clip(cv2.resize(af,(W,H),interpolation=cv2.INTER_CUBIC),0,1)
        # buang 'halo': mampatkan jalur separa lut sinar ke arah dalam, kemudian lembutkan
        af=smoothstep(af,0.10,0.92)
        af=s._edge_fix(src,af)
        af=s._solid_core(af)
        af=cv2.GaussianBlur(af,(0,0),1.1)
        # penstabilan masa: kawasan yang tak bergerak dipurata dengan frame lepas (kurang kelip di tepi tudung)
        if s.prev is not None:
            diff=cv2.GaussianBlur(np.abs(g-s.prev_gray),(0,0),3); w=np.clip(1-diff/0.06,0,1)*0.72
            af=af*(1-w)+s.prev*w
        s.prev=af; s.prev_gray=g
        # warna tepi: gunakan anggaran fgr RVM di jalur separa-lutsinar (buang bleed dinding putih)
        fg=cv2.resize(np.clip(fgr_lo,0,1),(W,H),interpolation=cv2.INTER_CUBIC)
        band=np.clip(1-np.abs(af-0.5)*2.6,0,1)[...,None]
        return af,src*(1-band)+fg*band
