import numpy as np, cv2, math
W,H=1080,1920
NAVY=(246,246,246); NAVYd=(200,200,200); YEL=(0,196,255); RED=(57,53,229); GRN=(125,182,46); INK=(246,246,246); WHITE=(255,255,255); GREY=(230,225,240)   # BGR
def ease(x): x=min(max(x,0.0),1.0); return 0.5-0.5*math.cos(math.pi*x)
def eout(x): x=min(max(x,0.0),1.0); return 1-(1-x)**3
def back(x):
    x=min(max(x,0.0),1.0); c=1.70158; return 1+(c+1)*(x-1)**3+c*(x-1)**2
class Cv:
    """kanvas BGRA uint8 untuk lukisan garis berantialias"""
    def __init__(s): s.im=np.zeros((H,W,4),np.uint8)
    def line(s,p,q,col,w=9,a=255):
        cv2.line(s.im,(int(round(p[0])),int(round(p[1]))),(int(round(q[0])),int(round(q[1]))),(*col,a),max(1,int(w)),cv2.LINE_AA)
        r=int(w//2); cv2.circle(s.im,(int(round(p[0])),int(round(p[1]))),r,(*col,a),-1,cv2.LINE_AA); cv2.circle(s.im,(int(round(q[0])),int(round(q[1]))),r,(*col,a),-1,cv2.LINE_AA)
    def circ(s,c,r,col,w=-1,a=255): cv2.circle(s.im,(int(round(c[0])),int(round(c[1]))),int(r),(*col,a),int(w),cv2.LINE_AA)
    def poly(s,pts,col,a=255): cv2.fillPoly(s.im,[np.array(pts,np.int32)],(*col,a),cv2.LINE_AA)
    def arc(s,c,r,a0,a1,col,w=8): cv2.ellipse(s.im,(int(c[0]),int(c[1])),(max(1,int(r)),max(1,int(r))),0,a0,a1,(*col,255),max(1,int(w)),cv2.LINE_AA)
    def rrect(s,x0,y0,x1,y1,r,col,a=255):
        x0,y0,x1,y1=map(int,(x0,y0,x1,y1)); r=int(min(r,(x1-x0)//2,(y1-y0)//2))
        cv2.rectangle(s.im,(x0+r,y0),(x1-r,y1),(*col,a),-1); cv2.rectangle(s.im,(x0,y0+r),(x1,y1-r),(*col,a),-1)
        for cx,cy in ((x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)): cv2.circle(s.im,(cx,cy),r,(*col,a),-1,cv2.LINE_AA)
    def rgba(s):
        f=s.im.astype(np.float32)/255.; return f[...,[2,1,0]],f[...,3:4]
def rot(v,deg):
    a=math.radians(deg); c,s=math.cos(a),math.sin(a); return (v[0]*c-v[1]*s,v[0]*s+v[1]*c)
# ---------------- orang lidi ----------------
def figure(cv,cx,by,sc=1.0,col=INK,lw=11,arm_l=(14,10),arm_r=(14,10),lean=0,mouth=0.0,brow=0.0,head_dy=0,tilt=0,breathe=0,legs=(13,-13),eyes_closed=False):
    """cx,by: tengah badan & tapak kaki. sudut lengan (bahu,siku) darjah dari menegak-ke-bawah; +ve = ke kiri-skrin (arah jam)."""
    L=lambda v:v*sc
    hip=(cx+lean*sc*0.5,by-L(175))
    neck=(hip[0]+lean*sc,hip[1]-L(120+4*breathe))
    sh=(neck[0],neck[1]+L(14))
    # kaki
    for sgn,ang in zip((1,-1),legs):
        k=(hip[0]+L(88)*math.sin(math.radians(ang)),hip[1]+L(88)); f=(k[0]+L(14)*math.sin(math.radians(ang)),by)
        cv.line(hip,k,col,lw*sc); cv.line(k,f,col,lw*sc)
    cv.line(hip,neck,col,lw*sc)
    # tangan: (sudut keluar dari badan, bengkokan siku). kiri-skrin +, kanan-skrin -
    for (u,bd),sgn in ((arm_l,1),(arm_r,-1)):
        e=rot((0,L(72)),sgn*u); elbow=(sh[0]+e[0],sh[1]+e[1])
        h=rot((0,L(66)),sgn*(u+bd)); hand=(elbow[0]+h[0],elbow[1]+h[1])
        cv.line(sh,elbow,col,lw*sc); cv.line(elbow,hand,col,lw*sc)
    # kepala
    hc=(neck[0]+L(math.sin(math.radians(tilt))*-30),neck[1]-L(40)+head_dy*sc); r=L(38)
    cv.circ(hc,r,col,max(3,int(lw*sc*0.8))); cv.circ(hc,r-lw*sc*0.4,WHITE,-1)
    ey=hc[1]-L(6)
    for dx in (-13,13):
        p=(hc[0]+L(dx),ey)
        if eyes_closed: cv.line((p[0]-L(6),p[1]),(p[0]+L(6),p[1]),col,max(3,int(4*sc)))
        else: cv.circ(p,max(2,L(4.2)),col,-1)
        by_=p[1]-L(16)
        cv.line((p[0]-L(8),by_+L(brow*6*(1 if dx<0 else -1))),(p[0]+L(8),by_-L(brow*6*(1 if dx<0 else -1))),col,max(2,int(4*sc)))
    # mulut: mouth -1 sedih .. 1 senyum
    mc=(hc[0],hc[1]+L(17)); mw=L(15)
    if abs(mouth)<0.12: cv.line((mc[0]-mw,mc[1]),(mc[0]+mw,mc[1]),col,max(3,int(4*sc)))
    else:
        pts=[(mc[0]+mw*u,mc[1]-L(9)*mouth*(1-u*u)+ (L(9)*mouth if True else 0)) for u in np.linspace(-1,1,13)]
        for i in range(12): cv.line(pts[i],pts[i+1],col,max(3,int(4*sc)))
    return hc
def heart(cv,c,r,col=RED):
    pts=[]
    for t in np.linspace(0,2*math.pi,60):
        x=16*math.sin(t)**3; y=13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t); pts.append((c[0]+x*r/16,c[1]-y*r/16))
    cv.poly(pts,col)
def sparkle(cv,c,r,col=YEL):
    pts=[]
    for i in range(8):
        a=i*math.pi/4; rr=r if i%2==0 else r*0.28; pts.append((c[0]+rr*math.sin(a),c[1]-rr*math.cos(a)))
    cv.poly(pts,col)
def cloud(cv,c,s,col):
    for dx,dy,r in ((-60,0,48),(0,-22,62),(62,2,46),(0,20,50),(-30,22,40),(34,22,42)): cv.circ((c[0]+dx*s,c[1]+dy*s),r*s,col,-1)
def qmark(cv,c,s,col=NAVY):
    cv.arc((c[0],c[1]),26*s,200,380,col,int(9*s)); cv.line((c[0]+26*s*math.cos(math.radians(20)),c[1]+26*s*math.sin(math.radians(20))),(c[0],c[1]+30*s),col,int(9*s)); cv.circ((c[0],c[1]+58*s),6*s,col,-1)
def check(cv,c,r,col=GRN):
    cv.circ(c,r,col,-1); cv.line((c[0]-r*0.42,c[1]+r*0.02),(c[0]-r*0.1,c[1]+r*0.36),WHITE,max(4,int(r*0.22))); cv.line((c[0]-r*0.1,c[1]+r*0.36),(c[0]+r*0.46,c[1]-r*0.3),WHITE,max(4,int(r*0.22)))
def cross(cv,c,r,col=RED):
    cv.circ(c,r,col,-1); d=r*0.38
    cv.line((c[0]-d,c[1]-d),(c[0]+d,c[1]+d),WHITE,max(4,int(r*0.22))); cv.line((c[0]+d,c[1]-d),(c[0]-d,c[1]+d),WHITE,max(4,int(r*0.22)))
def warn(cv,c,r,col=YEL):
    cv.poly([(c[0],c[1]-r),(c[0]+r*1.05,c[1]+r*0.8),(c[0]-r*1.05,c[1]+r*0.8)],col); cv.line((c[0],c[1]-r*0.3),(c[0],c[1]+r*0.35),INK,max(4,int(r*0.2))); cv.circ((c[0],c[1]+r*0.6),r*0.1,INK,-1)
def hourglass(cv,c,s,col=NAVY):
    cv.line((c[0]-34*s,c[1]-50*s),(c[0]+34*s,c[1]-50*s),col,int(8*s)); cv.line((c[0]-34*s,c[1]+50*s),(c[0]+34*s,c[1]+50*s),col,int(8*s))
    for a,b in (((-30,-50),(0,0)),((30,-50),(0,0)),((-30,50),(0,0)),((30,50),(0,0))): cv.line((c[0]+a[0]*s,c[1]+a[1]*s),(c[0]+b[0]*s,c[1]+b[1]*s),col,int(7*s))
    cv.poly([(c[0]-20*s,c[1]+46*s),(c[0]+20*s,c[1]+46*s),(c[0],c[1]+18*s)],YEL)
def dome(cv,c,s,col=NAVY):
    cv.arc((c[0],c[1]+10*s),46*s,180,360,col,int(9*s)); cv.line((c[0]-46*s,c[1]+10*s),(c[0]+46*s,c[1]+10*s),col,int(8*s)); cv.line((c[0]-34*s,c[1]+10*s),(c[0]-34*s,c[1]+48*s),col,int(8*s)); cv.line((c[0]+34*s,c[1]+10*s),(c[0]+34*s,c[1]+48*s),col,int(8*s)); cv.line((c[0],c[1]-36*s),(c[0],c[1]-58*s),col,int(7*s)); sparkle(cv,(c[0],c[1]-66*s),10*s)
def smiley(cv,c,s,col=NAVY):
    cv.circ(c,46*s,col,int(8*s)); cv.circ((c[0]-16*s,c[1]-10*s),5*s,col,-1); cv.circ((c[0]+16*s,c[1]-10*s),5*s,col,-1); cv.arc((c[0],c[1]+2*s),26*s,20,160,col,int(7*s))
def hands(cv,c,s,col=NAVY):
    cv.line((c[0]-52*s,c[1]+34*s),(c[0]-12*s,c[1]-8*s),col,int(11*s)); cv.line((c[0]+52*s,c[1]+34*s),(c[0]+12*s,c[1]-8*s),col,int(11*s)); heart(cv,(c[0],c[1]-34*s),26*s,RED)
def syukur(cv,c,s,col=NAVY):
    cv.arc((c[0],c[1]+10*s),42*s,10,170,col,int(10*s)); cv.line((c[0]-42*s,c[1]+16*s),(c[0]-52*s,c[1]-14*s),col,int(9*s)); cv.line((c[0]+42*s,c[1]+16*s),(c[0]+52*s,c[1]-14*s),col,int(9*s)); sparkle(cv,(c[0],c[1]-34*s),22*s)

BGC=(44,44,50)
def crescent(cv,c,r,col=YEL):
    cv.circ(c,r,col,-1); cv.circ((c[0]+r*0.45,c[1]-r*0.1),r*0.8,BGC,-1)
def masjid(cv,c,s,col=NAVY):
    x,y=c
    cv.rrect(x-50*s,y+6*s,x+50*s,y+52*s,4*s,col,255)
    # kubah penuh
    cv.circ((x,y+6*s),30*s,col,-1); cv.rrect(x-31*s,y+6*s,x+31*s,y+14*s,2*s,col,255)
    cv.line((x,y-22*s),(x,y-34*s),col,max(3,int(5*s)))
    crescent(cv,(x,y-45*s),10*s,YEL)
    # pintu melengkung
    cv.circ((x,y+30*s),11*s,BGC,-1); cv.rrect(x-11*s,y+30*s,x+11*s,y+52*s,1,BGC,255)
    for dx in (-60*s,60*s):
        cv.rrect(x+dx-6*s,y-10*s,x+dx+6*s,y+52*s,2*s,col,255)
        cv.poly([(x+dx-8*s,y-10*s),(x+dx+8*s,y-10*s),(x+dx,y-32*s)],col)
        cv.circ((x+dx,y-36*s),3*s,YEL,-1)

_HM={}
def doa(cv,c,s,col=NAVY):
    """tangan menadah doa (siluet dari rujukan pengguna) + bintang"""
    x,y=c
    w=int(112*s); 
    if w<4: return
    if w not in _HM:
        m=cv2.imread('/tmp/claude-0/s/163973637040/scratchpad/work/ref/hands_mask.png',0)
        h=max(int(w*m.shape[0]/m.shape[1]),2); _HM[w]=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)
    m=_HM[w]; h=m.shape[0]; x0=int(x-w/2); y0=int(y-h/2+4*s)
    X0,Y0=max(x0,0),max(y0,0); X1,Y1=min(x0+w,W),min(y0+h,H)
    if X1<=X0 or Y1<=Y0: return
    mm=m[Y0-y0:Y1-y0,X0-x0:X1-x0]; reg=cv.im[Y0:Y1,X0:X1]
    a=np.maximum(reg[...,3],mm)
    for k in range(3): reg[...,k]=np.where(mm>0,col[k],reg[...,k])
    reg[...,3]=a
