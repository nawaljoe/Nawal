#!/usr/bin/env python3
"""Robust Video Matting (RVM resnet50, temporal recurrent state) -> alpha video (gray, lossless FFV1).
usage: matte.py <in.mp4> <rvm.torchscript> <alpha.mkv> [max_frames]"""
import sys, subprocess, numpy as np, torch
src, model, out = sys.argv[1:4]; maxf = int(sys.argv[4]) if len(sys.argv) > 4 else 10**9
W, H = 1080, 1920
torch.set_num_threads(4)
m = torch.jit.load(model, map_location="cpu").eval()
rd = subprocess.Popen(["ffmpeg","-nostdin","-v","error","-i",src,"-f","rawvideo","-pix_fmt","rgb24","-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg","-nostdin","-v","error","-y","-f","rawvideo","-pix_fmt","gray","-s",f"{W}x{H}","-r","30","-i","-",
                       "-c:v","ffv1","-pix_fmt","gray",out], stdin=subprocess.PIPE)
rec = [None]*4; n = 0
with torch.no_grad():
    while n < maxf:
        buf = rd.stdout.read(W*H*3)
        if len(buf) < W*H*3: break
        x = torch.from_numpy(np.frombuffer(buf, np.uint8).reshape(H, W, 3).copy()).permute(2, 0, 1).float().div(255)[None]
        fgr, pha, *rec = m(x, *rec, 0.25)
        wr.stdin.write((pha[0, 0].clamp(0, 1).mul(255).byte().numpy()).tobytes()); n += 1
        if n % 60 == 0: print(n, flush=True)
wr.stdin.close(); wr.wait(); rd.kill(); print("frames", n)
