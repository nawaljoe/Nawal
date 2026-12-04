import numpy as np, cv2
def box(x,r): return cv2.boxFilter(x,-1,(2*r+1,2*r+1),normalize=True,borderType=cv2.BORDER_REPLICATE)
def guided(I,p,r,eps):
    """guided filter (He et al.) pada panduan kelabu: tepi alpha mengikut tepi sebenar imej."""
    mI,mp=box(I,r),box(p,r); cov=box(I*p,r)-mI*mp; var=box(I*I,r)-mI*mI
    a=cov/(var+eps); b=mp-a*mI; return box(a,r)*I+box(b,r)
def smoothstep(x,lo,hi): t=np.clip((x-lo)/(hi-lo),0,1); return t*t*(3-2*t)
class Refiner:
    def __init__(s): s.prev=None; s.prev_gray=None
    def __call__(s,src,alpha_lo,fgr_lo,W=1080,H=1920):
        """src: float RGB 1080x1920; alpha_lo/fgr_lo: keluaran RVM 720x1280. Pulang (alpha_halus, warna_fg)."""
        a=cv2.resize(alpha_lo,(W,H),interpolation=cv2.INTER_CUBIC); a=np.clip(a,0,1)
        g=cv2.cvtColor(src,cv2.COLOR_RGB2GRAY)
        # guided filter pada 1/2 skala (laju), kemudian naik semula
        h2,w2=H//2,W//2
        af=guided(cv2.resize(g,(w2,h2),interpolation=cv2.INTER_AREA),cv2.resize(a,(w2,h2),interpolation=cv2.INTER_AREA),6,2e-4)
        af=np.clip(cv2.resize(af,(W,H),interpolation=cv2.INTER_CUBIC),0,1)
        # buang 'halo': mampatkan jalur separa lut sinar ke arah dalam, kemudian lembutkan
        af=smoothstep(af,0.10,0.92); af=cv2.GaussianBlur(af,(0,0),1.1)
        # penstabilan masa: kawasan yang tak bergerak dipurata dengan frame lepas (kurang kelip di tepi tudung)
        if s.prev is not None:
            diff=cv2.GaussianBlur(np.abs(g-s.prev_gray),(0,0),3); w=np.clip(1-diff/0.04,0,1)*0.55
            af=af*(1-w)+s.prev*w
        s.prev=af; s.prev_gray=g
        # warna tepi: gunakan anggaran fgr RVM di jalur separa-lutsinar (buang bleed dinding putih)
        fg=cv2.resize(np.clip(fgr_lo,0,1),(W,H),interpolation=cv2.INTER_CUBIC)
        band=np.clip(1-np.abs(af-0.5)*2.6,0,1)[...,None]
        return af,src*(1-band)+fg*band
