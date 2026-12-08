#!/bin/bash
set -e
cd /tmp/claude-0/s/778535528501/scratchpad/work
GRADE="eq=brightness=0.015:contrast=1.06:saturation=0.97:gamma=1.05,colorbalance=rs=-0.01:bs=0.012:rm=-0.012:bm=0.01:rh=0.01:bh=-0.012,curves=all='0/0.01 0.25/0.24 0.75/0.77 1/0.99',unsharp=3:3:0.3"
ffmpeg -v error -y -i ../dl/ustaz.mp4 -vf "$GRADE,format=yuv420p" -an -c:v libx264 -crf 14 -preset medium -r 30 ustaz_graded.mp4
ffmpeg -v error -y -i ../dl/ustaz.mp4 -vn -af "highpass=f=85,afftdn=nr=14:nf=-32:tn=1,equalizer=f=250:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.5:g=2,equalizer=f=9000:t=h:w=1:g=-2,acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -ac 2 -c:a pcm_s16le ustaz_clean.wav
echo done
