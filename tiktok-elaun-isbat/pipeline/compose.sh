#!/usr/bin/env bash
# Final FFmpeg pass: base picture -> logo -> Remotion graphics -> HyperFrames typography, then FK outro appended.
#   ./compose.sh base.mp4 rem.mov hf.mov mix.wav logo.png outro.mp4 duration final.mp4
set -euo pipefail
BASE=$1 REM=$2 HF=$3 MIX=$4 LOGO=$5 OUTRO=$6 DUR=$7 OUT=$8
ffmpeg -nostdin -v error -y -i "$BASE" -i "$REM" -i "$HF" -loop 1 -framerate 30 -t "$DUR" -i "$LOGO" -i "$OUTRO" -i "$MIX" \
  -filter_complex "\
[3:v]scale=1080:1920:flags=lanczos,format=rgba[logo];\
[0:v][logo]overlay=format=auto[v0];\
[v0][1:v]overlay=format=auto:eof_action=pass[v1];\
[v1][2:v]overlay=format=auto:eof_action=pass,trim=duration=$DUR,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[main];\
[4:v]scale=1080:1920,fps=30,format=yuv420p,setsar=1[outro];\
[main][outro]concat=n=2:v=1:a=0[v];\
[5:a]atrim=duration=$DUR,aresample=48000[am];[4:a]aresample=48000,aformat=channel_layouts=stereo[ao];[am]aformat=channel_layouts=stereo[am2];[am2][ao]concat=n=2:v=0:a=1[a]" \
  -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset slow -crf 17 -profile:v high -level 4.2 -g 60 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
