import numpy as np, subprocess, sys, glob, time
sys.path.insert(0,'.')
import overlay as O
W,H=1080,1920; N0=272
from tl2 import TOTAL
N1=int(round(TOTAL*30))
files=sorted(glob.glob('chunks3/c*.mp4'))
open('chunks3/list.txt','w').write(''.join(f"file '{__import__('os').path.abspath(f)}'\n" for f in files))
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','main7.mp4'],stdin=subprocess.PIPE)
fr=subprocess.Popen(['ffmpeg','-v','error','-i','front.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
sz=W*H*3
while True:
    b=fr.stdout.read(sz)
    if len(b)<sz: break
    enc.stdin.write(b)
rd=subprocess.Popen(['ffmpeg','-v','error','-f','concat','-safe','0','-i','chunks3/list.txt','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
st=time.time(); n=N0
while n<N1:
    b=rd.stdout.read(sz)
    if len(b)<sz: print('short at',n); break
    base=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255.
    o=O.comp(base.copy(),n/30.)
    enc.stdin.write((np.clip(o,0,1)*255).astype(np.uint8).tobytes()); n+=1
    if n%300==0: print(n,N1,f'{time.time()-st:.0f}s',flush=True)
enc.stdin.close(); enc.wait(); print('ASMDONE',n)
