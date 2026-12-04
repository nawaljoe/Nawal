import cv2, numpy as np, subprocess
# ambil 120 frame merentasi video, cari piksel yang konsisten lebih terang daripada sekitar (teks watermark putih lut sinar)
cap=cv2.VideoCapture('/tmp/tt/tt.mp4'); N=int(cap.get(7))
acc=None; cnt=0
for i in np.linspace(60,N-60,150).astype(int):
    cap.set(1,i); ok,f=cap.read()
    if not ok: continue
    g=cv2.cvtColor(f[275:679],cv2.COLOR_BGR2GRAY).astype(np.float32)
    d=g-cv2.GaussianBlur(g,(0,0),3)          # high-pass
    p=(d>2).astype(np.float32)
    acc=p if acc is None else acc+p; cnt+=1
acc/=cnt
m=np.zeros_like(acc,np.uint8)
roi=np.zeros_like(m); roi[270:345,180:415]=1; roi[5:60,10:150]=1; roi[48:64,0:52]=1
m[(acc>0.62)&(roi>0)]=255
m=cv2.dilate(m,np.ones((5,5),np.uint8),iterations=1)
cv2.imwrite('wm_mask.png',m); print(m.sum()//255,'px')
