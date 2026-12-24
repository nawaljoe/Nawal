#!/bin/bash
# usage: render.sh SCRATCH BACKGROUND OUTPUT
set -e
S=$1; BG=$2; OUT=$3; U=/root/.claude/uploads/1afbdd2a-f567-50d9-ba9c-89862927b5f1
cd $S/build
# boomerang loop so the background covers the whole doa without a jump
ffmpeg -v error -y -i "$BG" -an -filter_complex "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1" -c:v libx264 -crf 16 -preset fast boom.mp4
T=(0 5.4 10.9 16.4 22.8 28.4 33.9 39 45)
in=(); f="[0:v]setsar=1[v0];[1:v]scale=1080:1920[logo];[v0][logo]overlay[v1];"; last=v1
for i in $(seq 0 7); do
  s=${T[$i]}; e=${T[$((i+1))]}; d=$(echo "$e-$s"|bc)
  in+=(-loop 1 -framerate 30 -t $d -i t$i.png)
  f+="[$((i+3)):v]format=rgba,fade=in:st=0:d=0.35:alpha=1,fade=out:st=$(echo "$d-0.3"|bc):d=0.3:alpha=1,setpts=PTS+$s/TB[t$i];[$last][t$i]overlay=eof_action=pass[o$i];"; last=o$i
done
f+="[$last]trim=0:45,format=yuv420p,settb=AVTB[main];[2:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:45[ma];"
f+="[11:v]scale=1080:1920,fps=30,format=yuv420p,setsar=1,settb=AVTB[ov];[11:a]aresample=48000,aformat=channel_layouts=stereo[oa];"
f+="[main][ov]xfade=transition=fadewhite:duration=0.6:offset=44.4[v];[ma][oa]acrossfade=d=0.6[a]"
ffmpeg -v error -y -stream_loop -1 -i boom.mp4 -i $U/d3478bf6-image.png -i $S/dl_b/v.mp4 "${in[@]}" -i $U/c900564d-FK_OUTRO.mp4 \
 -filter_complex "$f" -map "[v]" -map "[a]" -c:v libx264 -crf 20 -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
