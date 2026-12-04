import cv2, numpy as np, subprocess
cap=cv2.VideoCapture('/tmp/tt2/tt.mp4'); fps=cap.get(5); s,e=587.9,591.7
cap.set(1,round(s*fps))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','720x404','-r',str(fps),'-i','-',
 '-c:v','libx264','-crf','10','-preset','fast','-pix_fmt','yuv420p','D1c_lead_clean.mp4'],stdin=subprocess.PIPE)
m=np.zeros((404,720),np.uint8); m[28:78,586:714]=255; m=cv2.dilate(m,np.ones((3,3),np.uint8))
for i in range(int((e-s)*fps)):
    ok,f=cap.read()
    if not ok: break
    p.stdin.write(cv2.inpaint(f[452:856].copy(),m,3,cv2.INPAINT_TELEA).tobytes())
p.stdin.close(); p.wait()
