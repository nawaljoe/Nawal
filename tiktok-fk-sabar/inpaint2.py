import cv2, numpy as np, subprocess
cap=cv2.VideoCapture('/tmp/tt2/tt.mp4'); fps=cap.get(5)
s,e=589.9,594.0
cap.set(1,round(s*fps))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','720x404','-r',str(fps),'-i','-',
 '-c:v','libx264','-crf','10','-preset','fast','-pix_fmt','yuv420p','D1b_clean_native.mp4'],stdin=subprocess.PIPE)
for i in range(int((e-s)*fps)):
    ok,f=cap.read()
    if not ok: break
    f=f[452:856].copy(); t=s+i/fps
    m=np.zeros(f.shape[:2],np.uint8)
    m[28:78,586:714]=255                          # kotak "Mawar"
    if t<=591.8:                                   # sari kata: piksel putih + garis tepi
        m[336:386,232:488]=255
    m=cv2.dilate(m,np.ones((3,3),np.uint8))
    p.stdin.write(cv2.inpaint(f,m,3,cv2.INPAINT_TELEA).tobytes())
p.stdin.close(); p.wait()
