#!/bin/bash
# stabilise + normalise each B-roll clip to 1080x1920@30 with a shared warm cinematic grade
set -e
cd /tmp/claude-0/s/778535528501/scratchpad/work
f=$1; n=$(basename $f .MOV)
SC="fps=30,scale=1080:1920:flags=lanczos"
ffmpeg -v error -y -i $f -vf "$SC,vidstabdetect=shakiness=6:accuracy=15:stepsize=6:result=trf/$n.trf" -f null -
GRADE="eq=contrast=1.05:saturation=0.95:gamma=0.97,colorbalance=rs=0.02:gs=0.0:bs=-0.03:rm=0.03:gm=0.005:bm=-0.04:rh=0.03:bh=-0.03,curves=all='0/0.02 0.5/0.52 1/0.98',unsharp=3:3:0.35"
ffmpeg -v error -y -i $f -vf "$SC,vidstabtransform=input=trf/$n.trf:smoothing=20:zoom=4:optzoom=0:crop=black:interpol=bicubic,$GRADE,format=yuv420p" -an -c:v libx264 -crf 15 -preset medium -r 30 broll_p/$n.mp4
echo done $n
