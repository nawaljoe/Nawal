import numpy as np, onnxruntime as ort, subprocess, cv2
W,H=720,1280
sess=ort.InferenceSession('/tmp/ust/rvm/rvm_720x1280.onnx',providers=['CPUExecutionProvider'],
    sess_options=(lambda o:(setattr(o,'intra_op_num_threads',4),o)[1])(ort.SessionOptions()))
def init_state():
    return [np.zeros(s,np.float32) for s in [(1,16,320,180),(1,20,160,90),(1,40,80,45),(1,64,40,23)]]
def read_frames(src,t0,n,fps=30):
    p=subprocess.run(['ffmpeg','-v','error','-ss',str(t0),'-i',src,'-frames:v',str(n),'-vf',f'fps={fps},scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True)
    a=np.frombuffer(p.stdout,np.uint8); return a.reshape(-1,H,W,3)
def matte(frames,state=None):
    st=state or init_state(); out=[]
    for f in frames:
        x=(f.astype(np.float32)/255).transpose(2,0,1)[None]
        r=sess.run(None,{'src':x,'r1i':st[0],'r2i':st[1],'r3i':st[2],'r4i':st[3]})
        st=list(r[2:6]); out.append(r[1][0,0])
    return out,st

def matte_fg(frames,state=None):
    """sama seperti matte() tetapi juga pulangkan anggaran warna latar depan (fgr) untuk buang kesan warna dinding di tepi."""
    st=state or init_state(); al=[];fg=[]
    for f in frames:
        x=(f.astype(np.float32)/255).transpose(2,0,1)[None]
        r=sess.run(None,{'src':x,'r1i':st[0],'r2i':st[1],'r3i':st[2],'r4i':st[3]})
        st=list(r[2:6]); al.append(r[1][0,0]); fg.append(r[0][0].transpose(1,2,0))
    return al,fg,st
