import numpy as np, subprocess, sys, glob, os, cv2
sys.path.insert(0,'.')
import overlay as O
W,H=1080,1920; N0=272
fs=sorted(f for f in glob.glob('chunks3/c*.mp4') if os.path.exists(f.replace('.mp4','.done')))
open('chunks3/plist.txt','w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in fs))
NF=int(subprocess.run(['bash','-c',"for f in %s; do ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $f; done | paste -sd+ | bc"%' '.join(fs)],capture_output=True,text=True).stdout)
N1=N0+NF; print('frames',NF,'to',N1/30,flush=True)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','540x960','-r','30','-i','-','-i','main_audio7.wav','-t',str(N1/30),'-map','0:v','-map','1:a','-c:v','libx264','-crf','24','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest','preview.mp4'],stdin=subprocess.PIPE)
sz=W*H*3
def small(x): enc.stdin.write(cv2.resize((np.clip(x,0,1)*255).astype(np.uint8),(540,960),interpolation=cv2.INTER_AREA).tobytes())
fr=subprocess.Popen(['ffmpeg','-v','error','-i','front.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
while True:
    b=fr.stdout.read(sz)
    if len(b)<sz: break
    small(np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255.)
rd=subprocess.Popen(['ffmpeg','-v','error','-f','concat','-safe','0','-i','chunks3/plist.txt','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
n=N0
while n<N1:
    b=rd.stdout.read(sz)
    if len(b)<sz: break
    base=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255.
    small(O.comp(base.copy(),n/30.)); n+=1
enc.stdin.close(); enc.wait(); print('PREVDONE',n)
