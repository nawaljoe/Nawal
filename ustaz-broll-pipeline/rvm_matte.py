# Robust Video Matting (ONNX, CPU) -> matte alfa gray video (ffv1). usage: rvm_matte.py in.mp4 start dur out.mkv [ratio]
import sys, subprocess, numpy as np, onnxruntime as ort, time
inp,ss,dur,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
ratio=float(sys.argv[5]) if len(sys.argv)>5 else 0.25
W,H=1080,1920
so=ort.SessionOptions(); so.intra_op_num_threads=4
sess=ort.InferenceSession("rvm.onnx",so,providers=["CPUExecutionProvider"])
rd=subprocess.Popen(["ffmpeg","-v","error","-ss",str(ss),"-t",str(dur),"-i",inp,"-vf","fps=30","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
wr=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","gray","-s",f"{W}x{H}","-r","30","-i","-","-c:v","ffv1",out],stdin=subprocess.PIPE)
st=[np.zeros((1,1,1,1),np.float32) for _ in range(4)]
dr=np.array([ratio],np.float32); n=0; t0=time.time()
while True:
    buf=rd.stdout.read(W*H*3)
    if len(buf)<W*H*3: break
    x=(np.frombuffer(buf,np.uint8).reshape(H,W,3).astype(np.float32)/255).transpose(2,0,1)[None]
    fgr,pha,*st=sess.run(None,{"src":x,"r1i":st[0],"r2i":st[1],"r3i":st[2],"r4i":st[3],"downsample_ratio":dr})
    wr.stdin.write((np.clip(pha[0,0],0,1)*255).astype(np.uint8).tobytes()); n+=1
    if n%30==0: print(n,f"{n/(time.time()-t0):.1f}fps",flush=True)
wr.stdin.close(); wr.wait(); print("DONE",n)
