import cv2, numpy as np, subprocess
base=cv2.imread('wm_mask.png',0)
lab=np.zeros_like(base); lab[0:70,0:160]=base[0:70,0:160]
lab=cv2.dilate(lab,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
dm=cv2.dilate(base,np.ones((9,9),np.uint8)); dm[0:70,0:160]=0
base=cv2.bitwise_or(dm,lab)
cap=cv2.VideoCapture('/tmp/tt/tt.mp4'); fps=cap.get(5)
s=117.0; e=120.0
cap.set(1,int(s*fps))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','576x404','-r',str(fps),'-i','-',
 '-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p','D1_clean_raw.mp4'],stdin=subprocess.PIPE)
n=int((e-s)*fps)
for i in range(n):
    ok,f=cap.read()
    if not ok: break
    f=f[275:679].copy()
    m=base.copy()
    t=s+i/fps
    if 117.2<=t<=118.9: m[345:376,268:346]=255
    out=cv2.inpaint(f,m,3,cv2.INPAINT_TELEA)
    p.stdin.write(out.tobytes())
p.stdin.close(); p.wait()
