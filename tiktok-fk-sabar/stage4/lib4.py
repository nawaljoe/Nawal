import numpy as np, cv2, json, math, os
from rvmlib import read_frames, matte
from grade import srgb2lab, lab2srgb, stats, cinematic
W,H=1080,1920
SRC='/tmp/ust/1203.mp4'
# ---------- aset ----------
OV=cv2.cvtColor(cv2.imread('overlay1080.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255.
ZF=cv2.cvtColor(cv2.imread('zara.png'),cv2.COLOR_BGR2RGB)                 # 720x404, 593.4s
REF=ZF.astype(np.float32)/255.
def ease(x): x=min(max(x,0.0),1.0); return 0.5-0.5*math.cos(math.pi*x)
def lerp(a,b,t): return a+(b-a)*t
# ---------- Garis masa (sumber 1203.mp4 -> video akhir) ----------
HOOK=4.3
FREEZE0=HOOK-0.8
ISLAM_T=82.45   # dikemas kini dari perkataan 'Islam' (Whisper) dalam 'Tapi Islam tak ajar macam tu'
SEGS=[  # nama, src0, src1
 ('S2',78.12,83.70),('S3a',40.70,46.77),('S3b',63.60,69.93),('S4a',85.95,92.45),('S4b',96.24,105.60),
 ('S5',108.70,123.00),('S6',134.65,152.50),('S7',177.10,184.30)]
TL=[]; t=HOOK
for n,a,b in SEGS: TL.append(dict(name=n,s0=a,s1=b,o0=t,o1=t+(b-a))); t+=b-a
TOTAL=t
def seg_at(t):
    for s in TL:
        if s['o0']<=t<s['o1']: return s
    return TL[-1]
# ---------- Pembetul warna tetap (tiada kelip) ----------
class Corrector:
    def __init__(s,src,alpha,ref=REF,strength=(0.40,0.35)):
        bgm=(alpha<0.05)&(src.mean(2)>0.55)&((src.max(2)-src.min(2))<0.25)
        m=src[bgm].mean(0); s.g=np.clip(m.mean()/m,0.92,1.08).astype(np.float32)
        x=np.clip(src*s.g,0,1); fg=alpha>0.9
        med=np.median((x@np.array([.2126,.7152,.0722],np.float32))[fg]); s.gam=float(np.clip(np.log(0.50)/np.log(max(med,1e-3)),0.8,1.35))
        x=s._pre(src); s.ms,s.ss=stats(x,fg); s.mr,s.sr=stats(ref); s.st=strength
    def _pre(s,img):
        x=np.clip(img*s.g,0,1)**s.gam
        return x+0.10*(x-0.5)*(1-np.abs(2*x-1))*2
    def __call__(s,img):
        L=srgb2lab(np.clip(s._pre(img),0,1))
        for c,k in enumerate((s.st[0],s.st[1],s.st[1])):
            tm=s.ms[c]+(s.mr[c]-s.ms[c])*k; ts=s.ss[c]+(s.sr[c]-s.ss[c])*k*0.5
            L[...,c]=(L[...,c]-s.ms[c])*(ts/max(s.ss[c],1e-3))+tm
        L[...,0]=np.clip(L[...,0],0,100); return np.clip(lab2srgb(L),0,1)
# ---------- Meja ----------
DESK=np.array([(0,1850),(500,1806),(760,1776),(900,1764),(1080,1758),(1080,1920),(0,1920)],np.int32)   # hanya tepi meja depan (tanpa sudut kanan)
_m=np.zeros((H,W),np.uint8); cv2.fillPoly(_m,[DESK],255); DM=cv2.GaussianBlur(_m,(0,0),5).astype(np.float32)/255.
# ---------- Latar ----------
_h,_w=ZF.shape[:2]; _sc=1920/_h; _big=cv2.resize(ZF,(int(_w*_sc),1920),interpolation=cv2.INTER_CUBIC)
_x0=(_big.shape[1]-1080)//2+120; BGFULL=(cv2.GaussianBlur(_big[:,_x0:_x0+1080],(0,0),22)*0.38/255.).astype(np.float32)
_yy,_xx=np.mgrid[0:607,0:1080]; _r=np.sqrt(((_xx-540)/540)**2+((_yy-303)/303)**2); CVIG=(1-0.35*np.clip(_r-0.6,0,1))[...,None].astype(np.float32)
CFADE=np.ones(607,np.float32); CFADE[:70]=np.linspace(0,1,70); CFADE[-170:]=np.linspace(1,0,170)
GRAD=np.ones(1920,np.float32); GRAD[1100:]=np.linspace(1,0.55,820)
CTOP=225
def smooth(x): x=min(max(x,0.0),1.0); return x*x*(3-2*x)
_yy=np.linspace(0,1,H,dtype=np.float32)[:,None,None]
_top=np.array([0.075,0.050,0.052],np.float32); _mid=np.array([0.155,0.105,0.095],np.float32); _bot=np.array([0.045,0.035,0.038],np.float32)
_grad=np.where(_yy<0.45,_top+(_mid-_top)*(_yy/0.45),_mid+(_bot-_mid)*((_yy-0.45)/0.55))*np.ones((1,W,1),np.float32)
_gy,_gx=np.mgrid[0:H,0:W]; _glow=np.exp(-(((_gx-540)/520.)**2+((_gy-1000)/700.)**2)*1.6).astype(np.float32)[...,None]
BASEPLAIN=_grad+_glow*np.array([0.11,0.075,0.05],np.float32)
def build_base(t,warm):
    """Latar bersih selepas hook (tiada klip drama): gradient gelap + cahaya hangat lembut di belakang ustazah; hangat & cerah di penutup."""
    base=BASEPLAIN.copy()
    if warm>0: base=np.clip(base*np.array([1+1.1*warm,1+0.8*warm,1+0.35*warm],np.float32)+0.05*warm,0,1)
    return base
# ---------- Ustazah: zum smooth, berpijak di bawah-tengah ----------
def zoom_for(t):
    s=seg_at(t); u=t-s['o0']; d=s['o1']-s['o0']; n=s['name']
    if n=='S2':
        z=lerp(1.00,1.04,ease(u/d))
        tp=(ISLAM_T-s['s0'])            # "Islam tak ajar macam itu"
        if u>=tp: z=lerp(1.04,1.13,ease((u-tp)/0.35))
        return z
    plan={'S3a':(1.08,1.00),'S3b':(1.00,1.07),'S5':(1.08,1.00),'S6':(1.00,1.07),'S7':(1.08,1.00)}
    if n in plan: a,b=plan[n]; return lerp(a,b,ease(u/d))
    if n=='S4a': return lerp(1.05,1.00,ease(u/d))
    if n=='S4b': return lerp(1.00,1.08,ease(u/d))
    return 1.0
DROP=40
ZBASE=1.15
def place_ustazah(img,alpha,z):
    z=z*ZBASE
    M=np.float32([[z,0,540-z*540],[0,z,1920-z*1920+DROP]])
    return (cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC),cv2.warpAffine(alpha,M,(W,H),flags=cv2.INTER_CUBIC),
            cv2.warpAffine(DM,M,(W,H),flags=cv2.INTER_LINEAR,borderValue=1))
def compose_ustazah(base,s2,a2,dm):
    A=np.maximum(a2,dm); s2=s2*(1-0.22*dm[...,None])
    sh=cv2.GaussianBlur(np.roll(A,14,axis=0),(0,0),20)*0.6
    return s2*A[...,None]+base*(1-sh[...,None])*(1-A[...,None])
# ---------- Hook / flash (klip tampar, crop 9:16 'A') ----------
CLIP='/tmp/claude-0/s/163973637040/scratchpad/work/D1c_lead_clean.mp4'; CLIP0=587.9
_cap=None
def clip_frame(src_t):
    global _cap
    if _cap is None: _cap=cv2.VideoCapture(CLIP)
    _cap.set(1,int(round((src_t-CLIP0)*30))); ok,f=_cap.read(); return cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32)/255.
def crop_916(img,cx,zoom=1.0,cy=None):
    h,w=img.shape[:2]; cw=h*9/16/zoom; ch=h/zoom
    cx=min(max(cx,cw/2),w-cw/2); cy=h/2 if cy is None else min(max(cy,ch/2),h-ch/2)
    M=np.float32([[W/cw,0,-(cx-cw/2)*W/cw],[0,H/ch,-(cy-ch/2)*H/ch]])
    out=cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC)
    bl=cv2.GaussianBlur(out,(0,0),2.0); return np.clip(out+0.55*(out-bl),0,1)
def crop_top(img,cx,zoom):
    """crop 9:16 selaras ke atas (buang jalur sari kata di bawah klip); zoom 1.22 => tinggi 330px dari 404px"""
    h=img.shape[0]; return crop_916(img,cx,zoom,cy=h/zoom/2)
def hook_cx(t):
    # 0-1.1s Zara bercakap | 1.1s kamera potong ke Haris | ~3.05s kamera potong ke Zara berpaling
    if t<1.1: return 270
    if t<3.05: return 255+55*ease((t-1.5)/1.3)
    return 400+35*ease((t-3.05)/0.45)
def hook_frame(t):
    if t<FREEZE0:
        return crop_top(clip_frame(588.0+t),hook_cx(t),lerp(1.22,1.30,t/FREEZE0))
    u=(t-FREEZE0)/0.8; f=crop_916(ZF.astype(np.float32)/255.,410,lerp(1.12,1.24,ease(u)),cy=192)
    g=f.mean(2,keepdims=True); f=g+(f-g)*0.85          # desaturate sikit
    return f*0.80                                      # gelapkan 20%
def flash_frame(u):
    """flash 1s klip tampar: slow-mo 50%, gelap, tanpa audio, potong SEBELUM impak (src 590.2->590.7)."""
    f=crop_916(clip_frame(590.2+0.5*u),300+40*u,lerp(1.0,1.06,u)); f=f*0.45
    yy,xx=np.mgrid[0:H,0:W]; r=np.sqrt(((xx-540)/540)**2+((yy-960)/960)**2); return f*(1-0.5*np.clip(r-0.4,0,1))[...,None]
# ---------- Kapsyen (PNG dari Chromium) ----------
CAPDIR='/tmp/claude-0/s/163973637040/scratchpad/work/caps'
_cc={}
def load_cap(cid):
    if cid not in _cc:
        im=cv2.cvtColor(cv2.imread(f'{CAPDIR}/{cid}.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255.
        off=json.load(open(f'{CAPDIR}/{cid}.json')); _cc[cid]=(im,off['x'],off['y'])
    return _cc[cid]
def blit(dst,cid,scale=1.0,alpha=1.0):
    im,x,y=load_cap(cid); h,w=im.shape[:2]
    if abs(scale-1)>1e-3:
        cx,cy=x+w/2,y+h/2; nw,nh=max(int(w*scale),2),max(int(h*scale),2); im=cv2.resize(im,(nw,nh),interpolation=cv2.INTER_AREA if scale<1 else cv2.INTER_CUBIC); x,y=int(cx-nw/2),int(cy-nh/2); h,w=nh,nw
    x0,y0=max(x,0),max(y,0); x1,y1=min(x+w,W),min(y+h,H)
    if x1<=x0 or y1<=y0: return
    p=im[y0-y:y1-y,x0-x:x1-x]; a=p[...,3:4]*alpha
    dst[y0:y1,x0:x1]=dst[y0:y1,x0:x1]*(1-a)+p[...,:3]*a
def pop_scale(u):   # pop: 0.82 -> 1.08 -> 1.0 dalam ~0.22s
    if u>=0.22: return 1.0
    x=u/0.22; return 0.82+0.26*math.sin(min(x*1.6,1)*math.pi/2) - (0.08*smooth((x-0.62)/0.38) if x>0.62 else 0)
def overlay_brand(img):
    a=OV[...,3:4]; return img*(1-a)+OV[...,:3]*a
def finish(img,t,warm,seed):
    return cinematic(img,warm=warm*0.6,seed=seed)
