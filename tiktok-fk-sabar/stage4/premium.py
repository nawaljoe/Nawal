import numpy as np, cv2
_yy,_xx=np.mgrid[0:1920,0:1080]; _r=np.sqrt(((_xx-540)/540.)**2+((_yy-900)/1000.)**2); VIG=(1-0.28*np.clip(_r-0.35,0,1)**1.4).astype(np.float32)[...,None]
def premium(x):
    """x: float RGB 0..1 1080x1920 -> look 'high-end premium': kontras filmik, bloom lembut, split-tone teal/oren, vignet."""
    lum=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]
    s=x*x*(3-2*x); x=x+0.58*(s-x)                       # lengkung S
    # bloom (halation) hangat pada sorotan
    br=np.clip(lum-0.60,0,1)/0.40; sm=cv2.resize(br[...,0],(270,480),interpolation=cv2.INTER_AREA)
    bl=cv2.resize(cv2.GaussianBlur(sm,(0,0),7),(1080,1920),interpolation=cv2.INTER_CUBIC)[...,None]
    x=1-(1-x)*(1-0.50*bl*np.array([1.0,0.90,0.78],np.float32))
    lum=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]
    x=x+((1-lum)**2)*np.array([-0.012,0.004,0.024],np.float32)+(lum**2)*np.array([0.026,0.010,-0.020],np.float32)
    x=x*VIG
    return np.clip(x*1.02,0,1)
