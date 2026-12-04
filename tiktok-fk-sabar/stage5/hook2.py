import numpy as np, cv2, subprocess, sys
sys.path.insert(0,'.')
from lib4 import crop_916,crop_top,lerp,ease
from grade import cinematic
HD=5.4
raw=subprocess.run(['ffmpeg','-v','error','-ss','588.0','-t',str(HD+0.05),'-i','/tmp/ep/ep.mp4','-vf','crop=720:400:0:458','-r','30','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,400,720,3); print(fr.shape)
def cx(t):
    if t<1.1: return 270
    if t<3.0: return 255+55*ease((t-1.5)/1.3)
    return 400+30*ease((t-3.0)/1.2)
def zm(t): return lerp(1.22,1.34,min(t/HD,1)) if t<HD else 1.34
def hook_img(i): 
    t=i/30.; return crop_top(fr[i].astype(np.float32)/255.,cx(t),zm(t))
if __name__=='__main__':
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p','hook2.mp4'],stdin=subprocess.PIPE)
    n=int(HD*30)
    for i in range(n):
        o=cinematic(hook_img(i).astype(np.float32),0,i,grain=0.008,vig=0.15)
        p.stdin.write((np.clip(o,0,1)*255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
    c=cv2.VideoCapture('hook2.mp4'); out=[]
    for k in (10,40,75,95,120,160):
        c.set(1,k); ok,f=c.read(); out.append(cv2.resize(f,(270,480)))
    cv2.imwrite('hook2_sheet.png',np.hstack(out))
