import numpy as np, cv2, math, json
from gfx import *
from gfx import *
SPR={}
def spr(n):
    if n not in SPR: SPR[n]=cv2.imread(f'spr/{n}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/255.
    return SPR[n]
class Layer:
    def __init__(s): s.c=np.zeros((H,W,3),np.float32); s.a=np.zeros((H,W,1),np.float32)
    def over(s,rgb,a):
        na=a+s.a*(1-a); s.c=np.where(na>1e-5,(rgb*a+s.c*s.a*(1-a))/np.maximum(na,1e-5),0); s.a=na
    def cv(s,c,alpha=1.0): rgb,a=c.rgba(); s.over(rgb,a*alpha)
    def sprite(s,n,cx,cy,sc=1.0,alpha=1.0):
        im=spr(n); h,w=im.shape[:2]; nw,nh=max(int(w*sc),2),max(int(h*sc),2)
        if alpha<=0.003 or sc<=0.01: return
        im=cv2.resize(im,(nw,nh),interpolation=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC)
        x0,y0=int(cx-nw/2),int(cy-nh/2); X0,Y0=max(x0,0),max(y0,0); X1,Y1=min(x0+nw,W),min(y0+nh,H)
        if X1<=X0 or Y1<=Y0: return
        p=im[Y0-y0:Y1-y0,X0-x0:X1-x0]; rgb=p[...,[2,1,0]]; a=p[...,3:4]*alpha
        sub=Layer.__new__(Layer); c=s.c[Y0:Y1,X0:X1]; ca=s.a[Y0:Y1,X0:X1]
        na=a+ca*(1-a); s.c[Y0:Y1,X0:X1]=np.where(na>1e-5,(rgb*a+c*ca*(1-a))/np.maximum(na,1e-5),0); s.a[Y0:Y1,X0:X1]=na
CUE={}
def cue(n,i,default): 
    c=CUE.get(n); return c[i] if c and i<len(c) else default
def pop(t,t0,d=0.35): 
    u=(t-t0)/d; 
    return (0.0,0.0) if u<=0 else (back(u),min(u*2.2,1.0))
def panel(L,t,h=720,cy=860,w=900):
    sc,al=pop(t,0.0,0.4); sc=0.92+0.08*min(sc,1.04) if al>0 else 0
    cvv=Cv(); x0=W/2-w/2*sc; x1=W/2+w/2*sc; y0=cy-h/2*sc; y1=cy+h/2*sc
    sh=Cv(); sh.rrect(x0+6,y0+22,x1+6,y1+22,48,(0,0,0),170)
    s_rgb,s_a=sh.rgba(); s_a=cv2.GaussianBlur(s_a,(0,0),22)[...,None]*al; L.over(np.zeros_like(s_rgb)+0.07,s_a*0.8)
    cvv.rrect(x0-2,y0-2,x1+2,y1+2,50,(110,110,120),int(70*al)); cvv.rrect(x0,y0,x1,y1,48,(24,24,30),int(236*al))
    L.cv(cvv)
    return al
# ---------- A1: 5 S ----------
def sc_5s(t,d):
    L=Layer(); panel(L,t,h=560,cy=860)
    sc,al=pop(t,0.25); L.sprite('t5s',540,665,sc,al)
    xs=[195,367,540,713,885]; icons=[masjid,hourglass,syukur,smiley,hands]; labs=['solat','sabar','syukur','senyum','sentuhan']
    for i,(x,ic,lb) in enumerate(zip(xs,icons,labs)):
        t0=cue('5s',i,0.9+i*max((d-1.6)/5,0.3))
        sc,al=pop(t,t0,0.4)
        if al<=0: continue
        c=Cv(); cy=860
        c.circ((x,cy),68*max(sc,0.01),(44,44,50),-1); c.circ((x,cy),68*max(sc,0.01),(95,95,105),4)
        ic(c,(x,cy),1.0*max(sc,0.01)) 
        L.cv(c,al); L.sprite('l_'+lb,x,cy+112,max(sc,0.01)*0.8,al)
        if i<4:
            pass
    return L
# ---------- A2: Sabar vs Dizalimi ----------
def sc_vs(t,d):
    L=Layer(); panel(L,t,h=760,cy=850)
    c=Cv(); fx=lerp(540,250,ease((t-cue("vs",0,1.5)+0.2)/0.6)); 
    figure(c,fx,1185,1.3,col=INK,lw=11,arm_l=(58,48),arm_r=(58,48),mouth=-0.1,brow=0.3,tilt=8*math.sin(t*3),head_dy=0)
    if t<cue("vs",0,1.5)+0.1:
        q=ease((t-0.2)/0.4); 
        if q>0:
            qmark(c,(fx+100,700+10*math.sin(t*4)),1.4*q,NAVY); qmark(c,(fx-100,740-6*math.sin(t*4+1)),1.0*q,YEL)
    L.cv(c)
    sc,al=pop(t,0.2,0.3); L.sprite('apa',540,580,sc,al)
    s1,a1=pop(t,cue('vs',0,1.5),0.4); s2,a2=pop(t,cue('vs',1,1.9),0.4); s3,a3=pop(t,cue('vs',0,1.5)+0.2,0.3)
    L.sprite('sabar_chip',720,730,s1,a1); L.sprite('neq',720,860,s3,a3); L.sprite('zalim_chip',720,990,s2,a2)
    c2=Cv()
    if a1>0: check(c2,(900,730),34*s1,GRN)
    if a2>0: cross(c2,(900,990),34*s2,RED)
    L.cv(c2)
    return L
# ---------- A3: mengawal emosi ----------
def sc_emosi(t,d):
    L=Layer(); panel(L,t,h=700,cy=860)
    c=Cv(); calm=ease((t-cue('emosi',0,0.7))/0.6)
    col=INK
    # aura
    if calm>0: 
        for r,a in ((190,40),(150,60)): c.circ((540,830),r*(0.6+0.4*calm)*1.2,GRN,-1,int(a*calm))
    figure(c,540,1190,1.3,col=col,lw=11,arm_l=lerp_t((125,50),(24,172),calm),arm_r=lerp_t((125,50),(24,172),calm),mouth=-0.8+1.6*calm,brow=1.0*(1-calm),breathe=math.sin(t*5)*calm*1.2,head_dy=-6*calm,eyes_closed=calm>0.6)
    if calm<1:
        k=1-calm
        for i in range(3):
            x=470+i*70; y0=640-((t*220+i*60)%120)
            c.line((x,y0),(x+10,y0-48),RED,max(2,int(9*k)),int(255*k))
        for dx in (-1,1): c.line((540+dx*90,720),(540+dx*130,690),RED,int(9*k),int(255*k))
    L.cv(c)
    sc,al=pop(t,0.35,0.35); L.sprite('t_emosi',540,540,sc,al)
    return L
def lerp(a,b,u): return a+(b-a)*u
def lerp_t(a,b,u): return (a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)
# ---------- A4: melulu vs usaha ----------
def sc_melulu(t,d):
    L=Layer(); panel(L,t,h=620,cy=860)
    sc,al=pop(t,0.2); L.sprite('tag_sabaritu',540,640,sc,al)
    s1,a1=pop(t,cue('melulu',0,0.6),0.4); s2,a2=pop(t,cue('melulu',1,1.2),0.4)
    c=Cv()
    if a1>0: cross(c,(215,790),38*s1,RED)
    if a2>0: check(c,(215,950),38*s2,GRN)
    L.cv(c); L.sprite('r_melulu',640,790,s1,a1); L.sprite('r_usaha',640,950,s2,a2)
    return L
# ---------- A5: tenang -> berbincang ----------
def sc_flow(t,d):
    L=Layer(); panel(L,t,h=520,cy=860)
    s1,a1=pop(t,0.15); s2,a2=pop(t,cue('flow',0,0.45)); s3,a3=pop(t,cue('flow',0,0.45)-0.15)
    L.sprite('f_tenang',330,860,s1,a1); L.sprite('arrow',540,860,s3*0.55,a3); L.sprite('f_bincang',760,860,s2,a2)
    return L
# ---------- A6: biar diri dizalimi ----------
def sc_biar(t,d):
    L=Layer(); panel(L,t,h=800,cy=860)
    c=Cv()
    cloud(c,(540,650),1.2,(120,120,130)); 
    for i in range(7):
        x=430+i*38; y=(t*340+i*83)%200+700
        c.line((x,y),(x-6,y+22),NAVY,6,int(200*(1-(y-700)/200)))
    figure(c,540,1130,1.2,col=INK,lw=11,arm_l=(14,8),arm_r=(14,8),mouth=-0.9,brow=-0.8,lean=-14,head_dy=22,tilt=-10,breathe=-1)
    L.cv(c)
    s1,a1=pop(t,0.4,0.4); L.sprite('biar',540,1165,s1,a1)
    c2=Cv()
    if a1>0: cross(c2,(250,1165),30*s1,RED)
    L.cv(c2)
    s2,a2=pop(t,max(d-1.0,1.0),0.4); L.sprite('islam',540,530,s2,a2)
    return L
# ---------- A7: tanda kezaliman ----------
def sc_tanda(t,d):
    L=Layer(); panel(L,t,h=640,cy=860)
    sc,al=pop(t,0.2); L.sprite('tag_tanda',540,660,sc,al)
    c=Cv(); names=['r_fizikal','r_hina','r_mental']
    for i,n in enumerate(names):
        s1,a1=pop(t,cue('tanda',i,0.55+i*0.35),0.4)
        if a1>0: warn(c,(215,790+i*110),34*s1,YEL)
        L.sprite(n,640,790+i*110,s1,a1)
    L.cv(c); return L
# ---------- A8: kezaliman + kemudaratan ----------
def sc_kahwin(t,d):
    L=Layer(); panel(L,t,h=640,cy=860)
    s0,a0=pop(t,0.15); L.sprite('t_kahwin',540,680,s0,a0)
    s1,a1=pop(t,cue('kahwin',0,0.5),0.4); s2,a2=pop(t,cue('kahwin',1,0.9),0.4); s3,a3=pop(t,cue('kahwin',1,0.9)-0.15,0.3)
    L.sprite('k_zalim',540,800,s1,a1); L.sprite('plus',540,880,s3,a3); L.sprite('k_mudarat',540,980,s2,a2); return L
# ---------- A9: sabar digalakkan vs dizalimi ----------
def sc_galak(t,d):
    L=Layer(); panel(L,t,h=560,cy=860)
    s1,a1=pop(t,0.2,0.4); s2,a2=pop(t,cue('galak',0,0.65),0.4)
    c=Cv()
    if a1>0: check(c,(205,770),36*s1,GRN)
    if a2>0: cross(c,(205,950),36*s2,RED)
    L.cv(c); L.sprite('g_sabar',620,770,s1,a1); L.sprite('g_zalim',620,950,s2,a2); return L
SCENES={'5s':sc_5s,'vs':sc_vs,'emosi':sc_emosi,'melulu':sc_melulu,'flow':sc_flow,'biar':sc_biar,'tanda':sc_tanda,'kahwin':sc_kahwin,'galak':sc_galak}
if __name__=='__main__':
    import sys
    rows=[]
    spec=[('5s',5.0,[0.5,1.5,3.0,4.5]),('vs',3.5,[0.5,1.6,2.4,3.3]),('emosi',1.8,[0.2,0.7,1.2,1.7]),('melulu',2.2,[0.3,0.8,1.5,2.1]),('flow',1.0,[0.2,0.6,0.9,1.0]),('biar',2.1,[0.3,0.8,1.5,2.0]),('tanda',1.7,[0.3,0.8,1.2,1.6]),('kahwin',1.4,[0.2,0.6,1.0,1.3]),('galak',1.4,[0.2,0.6,1.0,1.3])]
    for name,d,ts in spec:
        row=[]
        for t in ts:
            L=SCENES[name](t,d); bg=np.full((H,W,3),(0.16,0.15,0.15),np.float32)
            o=L.c*L.a+bg*(1-L.a); row.append(cv2.resize((o*255).astype(np.uint8),(216,384)))
        rows.append(np.hstack(row))
    cv2.imwrite('scenes_sheet.png',cv2.cvtColor(np.vstack([np.hstack([rows[i],rows[i+1]]) for i in range(0,8,2)]+[np.hstack([rows[8],np.zeros_like(rows[8])])]),cv2.COLOR_RGB2BGR))
