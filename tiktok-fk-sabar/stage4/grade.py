import numpy as np, cv2
def srgb2lab(x): return cv2.cvtColor(np.clip(x,0,1).astype(np.float32),cv2.COLOR_RGB2LAB)
def lab2srgb(x): return cv2.cvtColor(x.astype(np.float32),cv2.COLOR_LAB2RGB)
def stats(img,mask=None):
    L=srgb2lab(img).reshape(-1,3)
    if mask is not None: L=L[mask.reshape(-1)>0.5]
    return L.mean(0),L.std(0)

def correct_ustazah(src,alpha,ref_img,strength=(0.40,0.35)):
    """src,ref_img float RGB 0..1; alpha 0..1. Betulkan WB/exposure/kontras, kemudian padankan ke klip drama."""
    # 1) WB: kelabu-dunia pada dinding terang (latar, alpha=0, kurang tepu)
    bgm=(alpha<0.05)&(src.mean(2)>0.55)&((src.max(2)-src.min(2))<0.25)
    info={}
    if bgm.sum()>5000:
        m=src[bgm].mean(0); g=np.clip(m.mean()/m,0.92,1.08); src=np.clip(src*g,0,1); info['wb_gain']=g.round(3)
    # 2) pencahayaan: sasar luminans median badan ~0.50, lengkung gamma lembut
    fg=alpha>0.9; lum=src@np.array([.2126,.7152,.0722],np.float32)
    med=np.median(lum[fg]); gam=np.clip(np.log(0.50)/np.log(max(med,1e-3)),0.8,1.35); src=np.clip(src,0,1)**gam
    info['fg_median_before']=round(float(med),3); info['gamma']=round(float(gam),3)
    # 3) kontras S-curve ringan
    src=np.clip(src,0,1); src=src+0.10*(src-0.5)*(1-np.abs(2*src-1))*2
    # 4) color match Lab ke klip drama (separa kekuatan)
    ms,ss=stats(src,fg); mr,sr=stats(ref_img)
    L=srgb2lab(src)
    for c,s in enumerate((strength[0],strength[1],strength[1])):
        tgt_m=ms[c]+(mr[c]-ms[c])*s
        tgt_s=ss[c]+(sr[c]-ss[c])*s*0.5
        L[...,c]=(L[...,c]-ms[c])*(tgt_s/max(ss[c],1e-3))+tgt_m
    L[...,0]=np.clip(L[...,0],0,100); out=np.clip(lab2srgb(L),0,1)
    return out,info

def skin_report(img,alpha):
    h,w=alpha.shape; ys,xs=np.where(alpha>0.9); y0=ys.min(); 
    box=img[y0+int(0.07*(h-y0)):y0+int(0.20*(h-y0)), int(xs.mean())-70:int(xs.mean())+70]
    hsv=cv2.cvtColor((box*255).astype(np.uint8),cv2.COLOR_RGB2HSV).reshape(-1,3).astype(float)
    return dict(hue_deg=round(hsv[:,0].mean()*2,1),sat=round(hsv[:,1].mean()/255,2),val=round(hsv[:,2].mean()/255,2))

def cinematic(img,warm=0.0,seed=0,grain=0.011,vig=0.2):
    """img float RGB 0..1 -> teal&orange lembut, shadow lifted, highlight roll-off, grain, vignette. warm 0..1 untuk penutup."""
    x=img.copy()
    lum=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]
    x=x*(1-0.045)+0.045                                       # shadow sedikit lifted
    hi=np.clip(x-0.78,0,None); x=np.where(x>0.78,0.78+0.22*np.tanh(hi/0.22),x)   # highlight roll-off lembut
    sh=(1-lum)**2; hl=lum**2
    x=x+sh*np.array([-0.020,0.012,0.030],np.float32)+hl*np.array([0.035,0.014,-0.026],np.float32)  # teal bayang / oren highlight
    g=x@np.array([.2126,.7152,.0722],np.float32); x=g[...,None]+(x-g[...,None])*0.96  # sat 0.96, tak over-saturate
    if warm>0:
        x=x*np.array([1+0.09*warm,1+0.02*warm,1-0.10*warm],np.float32)+0.06*warm
    h,w=x.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
    r=np.sqrt(((xx-w/2)/(w/2))**2+((yy-h*0.48)/(h*0.58))**2); x*= (1-vig*np.clip(r-0.55,0,1)**1.5)[...,None]
    rng=np.random.default_rng(seed); n=rng.normal(0,grain,(h,w,1)).astype(np.float32)
    x=x+n*(0.4+0.6*(1-np.abs(2*g[...,None]-1)))              # grain lebih kuat di midtone
    return np.clip(x,0,1)
