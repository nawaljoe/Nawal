import numpy as np, subprocess, sys, glob, time
sys.path.insert(0,'.')
import overlay as O
W,H=1080,1920; N0=272
from tl2 import TOTAL
N1=int(round(TOTAL*30))
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','main7.mp4'],stdin=subprocess.PIPE)
fr=subprocess.Popen(['ffmpeg','-v','error','-i','front.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
sz=W*H*3
while True:
    b=fr.stdout.read(sz)
    if len(b)<sz: break
    enc.stdin.write(b)
import os
st=time.time(); n=N0; k=0
while n<N1:
    f=f'chunks4/c{k:02d}.mp4'
    while not os.path.exists(f.replace('.mp4','.done')): time.sleep(10)
    rd=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    while True:
        b=rd.stdout.read(sz)
        if len(b)<sz: break
        base=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255.
        o=O.comp(base.copy(),n/30.)
        enc.stdin.write((np.clip(o,0,1)*255).astype(np.uint8).tobytes()); n+=1
    rd.wait(); k+=1; print(f,n,N1,f'{time.time()-st:.0f}s',flush=True)
enc.stdin.close(); enc.wait(); print('ASMDONE',n)
