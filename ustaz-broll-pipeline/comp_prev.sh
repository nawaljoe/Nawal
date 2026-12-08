#!/bin/bash
# $1 = output, $2 = broll file, $3 = broll in, $4 = ustaz ss, $5 = dur, $6 = matte
W=/tmp/claude-0/s/778535528501/scratchpad/work
ffmpeg -nostdin -v error -y -ss $4 -t $5 -i $W/ustaz_graded.mp4 -i $6 -ss $3 -t $5 -i $2 -f lavfi -t $5 -i "color=c=black:s=1080x1920:r=30,format=gray,geq=lum='clip((Y-1450)/110*255,0,255)'" -filter_complex "
[2:v]scale=1188:2112:flags=lanczos,crop=1080:1920:'54+14*sin(t*0.35)':'96+8*cos(t*0.3)',gblur=sigma=4.5,eq=brightness=-0.035:saturation=0.95:contrast=1.03,setsar=1[bg];
[1:v]format=gray,gblur=sigma=1.1,lutyuv=y='clip((val-34)*255/(222-34),0,255)'[m];
[m][3:v]blend=all_mode=lighten[a];
[0:v]format=yuva420p[fg0];[fg0][a]alphamerge[fg];
[bg][fg]overlay=format=auto,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -crf 17 -preset fast -r 30 $1
