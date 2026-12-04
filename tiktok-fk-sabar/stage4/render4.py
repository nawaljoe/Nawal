import numpy as np, cv2, json, math
from lib4 import *
CAPS=json.load(open('caps_src.json'))
def out_to_src(t): s=seg_at(t); return s['s0']+(t-s['o0'])
def src_to_out(name,ts): s=[x for x in TL if x['name']==name][0]; return s['o0']+(ts-s['s0'])
SEGD={s['name']:s for s in TL}
FLASH_T0=src_to_out('S4a',89.02)       # pada "penderaan fizikal"
def mask_clean(a):
    a=np.clip(a,0,1); a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3),np.uint8)),(0,0),1.2); return a
from rvmlib import matte_fg
from refine import Refiner
def grab(ts,warm_n=18):
    fr=read_frames(SRC,max(ts-warm_n/30,0),warm_n+1); al,fg,_=matte_fg(fr); R=Refiner()
    for i in range(len(fr)):
        s=cv2.resize(fr[i],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255.
        a,f=R(s,al[i],fg[i])
    return f,a
def warm_at(t):
    s=SEGD['S7']
    return smooth((t-s['o0'])/((s['o1']-s['o0'])*0.85)) if t>=s['o0'] else 0.0
def active_caption(t):
    if t<HOOK: return None
    s=seg_at(t); ts=out_to_src(t)
    for i,(a,b,txt,n) in enumerate(CAPS):
        if n==s['name'] and a<=ts<b: return i,(ts-a)
    return None
def render_frame(t,src,alpha,corr,seed=0,guides=False):
    if t<HOOK:
        img=hook_frame(t).astype(np.float32)
        if t>=FREEZE0:
            img=cinematic(img,0,seed,grain=0.008,vig=0.15)
            blit(img,'hook',pop_scale(t-FREEZE0))
            if t<FREEZE0+0.07: img=np.clip(img+0.55*(1-(t-FREEZE0)/0.07),0,1)      # kilat putih ketika "bass hit"
        else: img=cinematic(img,0,seed,grain=0.008,vig=0.15)
    else:
        s=seg_at(t); warm=warm_at(t)
        base=build_base(t,warm); z=zoom_for(t)
        s2,a2,dm=place_ustazah(corr(src),alpha,z)
        img=cinematic(compose_ustazah(base,s2,a2,dm),warm=warm*0.6,seed=seed)
        if False:     # flash klip tampar 1s, slow-mo 50%, gelap, tanpa audio
            u=(t-FLASH_T0); k=min(u/0.08,1,(1.0-u)/0.08); f=flash_frame(u)
            img=img*(1-k)+f*k
        ts=out_to_src(t)
        if s['name']=='S3b': blit(img,'t_sabar',pop_scale(t-s['o0']))
        if s['name']=='S5' and 112.0<=ts<117.5: blit(img,'t_zalim',pop_scale(ts-112.0))
        if s['name']=='S7': blit(img,'t_help',pop_scale(t-s['o0']))
        if s['name']=='S6' and 142.72<=ts<144.9: blit(img,'arab',pop_scale(ts-142.72))
        c=active_caption(t)
        if c and not (c[0] is None):
            i,u=c; blit(img,f'cap{i:02d}',0.92+0.08*min(u/0.1,1),1.0)
    blit(img,'credit')
    img=overlay_brand(img)
    img=np.clip(img,0,1)
    if guides:
        o=(img*255).astype(np.uint8).copy()
        cv2.line(o,(0,1632),(W,1632),(255,0,0),3); cv2.line(o,(950,0),(950,H),(255,0,0),3)
        cv2.putText(o,'15% bawah',(20,1625),0,1.0,(255,0,0),3); cv2.putText(o,'12% kanan',(955,60),0,0.7,(255,0,0),2); return o
    return (img*255).astype(np.uint8)
