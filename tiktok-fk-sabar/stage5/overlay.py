import numpy as np, cv2, subprocess, sys, os, json, math, time
sys.path.insert(0,'.')
import scenes
from scenes import SCENES, Layer, spr, CUE
from tl2 import TL, T0, TOTAL
from lib4 import OV, pop_scale
W,H,FPS=1080,1920,30
def ease(x): x=min(max(x,0.0),1.0); return 0.5-0.5*math.cos(math.pi*x)
def s2o(ts):
    for s in TL:
        if s['s0']-1e-6<=ts<=s['s1']+1e-6: return s['o0']+ts-s['s0']
    # dalam potongan: pilih sempadan terdekat
    best=min(TL,key=lambda s:min(abs(ts-s['s0']),abs(ts-s['s1'])))
    return best['o0'] if abs(ts-best['s0'])<abs(ts-best['s1']) else best['o1']
# nama, src mula, src tamat, isyarat (saat sumber, selari dengan perkataan ustazah)
# HANYA ketika ustazah menunduk (tetingkap pandangan dari gaze.json, +-0.1s); isyarat = saat tempatan dalam tetingkap
PLAN=[('5s',6.3,9.3,[]),
      ('vs',20.6,24.3,[1.0,1.5]),
      ('emosi',40.3,42.2,[0.6]),
      ('melulu',42.8,45.2,[0.5,1.0]),
      ('biar',80.1,82.4,[]),
      ('kahwin',108.94,110.3,[0.45,0.8]),
      ('galak',169.1,170.7,[0.65])]
SCN=[]
for n,a,b,cs in PLAN:
    o0,o1=s2o(a),s2o(b); SCN.append(dict(n=n,o0=o0,o1=o1,cues={n:cs}))
def gfx_alpha(t,fi=0.30,fo=0.30):
    """alpha kabur latar: kesatuan tetingkap, lembut di sempadan"""
    # gabung tetingkap bersebelahan (jarak<0.5s)
    W_=[]
    for s in SCN:
        if W_ and s['o0']-W_[-1][1]<0.5: W_[-1][1]=s['o1']
        else: W_.append([s['o0'],s['o1']])
    g=0
    for a,b in W_:
        g=max(g,min(ease((t-a)/fi),ease((b-t)/fo)))
    return g
def scene_at(t):
    for s in SCN:
        if s['o0']<=t<s['o1']+0.2: return s
    return None
def blur_veil(img,g):
    sm=cv2.resize(img,(W//8,H//8),interpolation=cv2.INTER_AREA)
    sm=cv2.GaussianBlur(sm,(0,0),5.0)
    bl=cv2.resize(sm,(W,H),interpolation=cv2.INTER_CUBIC)
    veil=np.array([0.04,0.04,0.05],np.float32)
    bl=bl*0.50+veil*0.50
    return img*(1-g)+bl*g
# ---- kapsyen ----
CAPS=json.load(open('caps2.json')); _cc={}
def cap(i):
    if i not in _cc:
        f=f'caps2/c{i:03d}'; im=cv2.cvtColor(cv2.imread(f+'.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255.
        o=json.load(open(f+'.json')); _cc[i]=(im,o['x'],o['y'])
    return _cc[i]
CAPO=[]
for i,(a,b,tx) in enumerate(CAPS):
    oa,ob=s2o(a),s2o(b)
    if ob-oa>0.15: CAPO.append((oa,ob,i))
def blit(dst,i,sc=1.0,alpha=1.0):
    im,x,y=cap(i); h,w=im.shape[:2]
    if abs(sc-1)>1e-3:
        cx,cy=x+w/2,y+h/2; nw,nh=max(int(w*sc),2),max(int(h*sc),2); im=cv2.resize(im,(nw,nh),interpolation=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC); x,y=int(cx-nw/2),int(cy-nh/2); h,w=nh,nw
    x0,y0=max(x,0),max(y,0); x1,y1=min(x+w,W),min(y+h,H)
    if x1<=x0 or y1<=y0: return
    p=im[y0-y:y1-y,x0-x:x1-x]; a=p[...,3:4]*alpha
    dst[y0:y1,x0:x1]=dst[y0:y1,x0:x1]*(1-a)+p[...,:3]*a
ARAB=(s2o(142.72),s2o(144.9)); NAMA=(10.2,14.9)
def sprite_over(img,n,cx,cy,sc=1.0,al=1.0):
    L=Layer(); L.sprite(n,cx,cy,sc,al); a=L.a; img[:]=img*(1-a)+L.c*a
def comp(base,t):
    img=base
    g=gfx_alpha(t)
    if g>0.003: img=blur_veil(img,g)
    s=scene_at(t)
    if s and g>0.003:
        CUE.clear(); CUE.update(s['cues'])
        d=s['o1']-s['o0']; lt=t-s['o0']
        L=SCENES[s['n']](lt,d)
        # lenyap lembut pada akhir
        fo=ease((s['o1']+0.15-t)/0.3) if t>s['o1']-0.15 else 1.0
        a=L.a*fo; img=img*(1-a)+L.c*a
    # sepanduk tajuk (kekal) / ayat Arab
    show_ar=ARAB[0]-0.2<=t<=ARAB[1]+0.1
    if not show_ar:
        u=(t-T0)/0.5; al=ease(u)
        sprite_over(img,'banner',540,336,1.0,al)
    else:
        u=min((t-(ARAB[0]-0.2))/0.35,(ARAB[1]+0.1-t)/0.3); sprite_over(img,'arab',540,640,0.9+0.1*ease(u),ease(u))
    if NAMA[0]<=t<=NAMA[1]:
        u=min((t-NAMA[0])/0.4,(NAMA[1]-t)/0.4); sprite_over(img,'nama',540+ (1-ease(u))*-120,1240,1.0,ease(u))
    # kapsyen
    for a,b,i in CAPO:
        if a<=t<b+0.02:
            sc=pop_scale(t-a); al=min(1,(b-t)/0.06+0.0)
            blit(img,i,sc,min(1,al)); break
    return img*(1-OV[...,3:4])+OV[...,:3]*OV[...,3:4]
if __name__=='__main__':
    print([ (s['n'],round(s['o0'],2),round(s['o1'],2)) for s in SCN])
