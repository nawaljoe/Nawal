import numpy as np, cv2
H,W=1920,1080
_yy,_xx=np.mgrid[0:H,0:W].astype(np.float32)
KEY=np.exp(-(((_xx-180)/620.)**2+((_yy-620)/760.)**2)/2).astype(np.float32)[...,None]
VIGN=(1-0.16*np.clip(np.sqrt(((_xx-540)/560.)**2+((_yy-940)/1050.)**2)-0.45,0,1)**1.3).astype(np.float32)[...,None]
def smooth(x,lo,hi): t=np.clip((x-lo)/(hi-lo),0,1); return t*t*(3-2*t)
def lum(x): return x@np.array([.2126,.7152,.0722],np.float32)
def aware_blur(src,alpha,sig=15.0,sc=4):
    """kaburan latar peka-matte: piksel subjek tidak 'berdarah' ke latar"""
    w=1-np.clip(cv2.dilate(alpha,np.ones((25,25),np.uint8)),0,1); w=cv2.GaussianBlur(w,(0,0),6)
    s=cv2.resize(src*w[...,None],(W//sc,H//sc),interpolation=cv2.INTER_AREA); ws=cv2.resize(w,(W//sc,H//sc),interpolation=cv2.INTER_AREA)
    n=cv2.GaussianBlur(s,(0,0),sig); d=cv2.GaussianBlur(ws,(0,0),sig)[...,None]
    out=n/np.maximum(d,1e-3)
    # kawasan tanpa latar (di bawah subjek): isi dengan kaburan biasa
    full=cv2.GaussianBlur(cv2.resize(src,(W//sc,H//sc),interpolation=cv2.INTER_AREA),(0,0),sig)
    m=smooth(d,0.02,0.25); out=out*m+full*(1-m)
    return np.clip(cv2.resize(out,(W,H),interpolation=cv2.INTER_CUBIC),0,1)
def grade_bg(b):
    l=lum(b)[...,None]; b=l+(b-l)*0.88                 # kurangkan ketepuan sedikit
    hi=np.clip(l-0.72,0,1)/0.28                       # sorotan tingkap -> bokeh bersinar
    b=b*1.0+0.05*hi*np.array([1.0,0.95,0.86],np.float32)
    b=b*np.array([1.015,1.0,0.975],np.float32)         # hangat lembut
    b=b*0.66                                           # latar digelapkan (subjek kekal terang)
    return np.clip(b,0,1)
def grade_subject(f,alpha,gain=1.0):
    m=np.clip(alpha,0,1)
    f=f*np.array([1.025,1.0,0.97],np.float32)*1.045
    # pencahayaan utama lembut dari kiri atas (hangat)
    f=1-(1-f)*(1-0.13*KEY*np.array([1.0,0.92,0.80],np.float32))
    # lengkung S ringan + kejelasan (clarity) pada subjek sahaja
    s=f*f*(3-2*f); f=f+0.22*(s-f)
    bl=cv2.GaussianBlur(f,(0,0),10); f=f+0.22*(f-bl)
    l=lum(f)[...,None]; f=l+(f-l)*1.06
    return np.clip(f*gain,0,1)
def relight(src,alpha,fg,gain=1.0):
    """src,fg: float RGB 1080x1920; alpha 0..1. Pulang bingkai siap: subjek tajam, latar asli dikaburkan, cahaya sinematik."""
    bg=grade_bg(aware_blur(src,alpha))
    sub=grade_subject(fg,alpha,gain)
    a=np.clip(alpha,0,1)[...,None]
    out=sub*a+bg*(1-a)
    # kilauan lembut (Orton) + vinyet + butiran halus
    gl=cv2.GaussianBlur(cv2.resize(out,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),6)
    gl=cv2.resize(gl,(W,H),interpolation=cv2.INTER_CUBIC)
    out=1-(1-out)*(1-0.13*gl)
    return np.clip(out*VIGN,0,1)
