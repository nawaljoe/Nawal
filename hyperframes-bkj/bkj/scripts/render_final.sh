#!/bin/bash
# Render penuh -> potong ayat "dua kali" -> cantum outro FK.  Guna: bash scripts/render_final.sh <outro.mp4> <output.mp4>
set -e
cd "$(dirname "$0")/.."
OUTRO="$1"; OUT="$2"; S=$(mktemp -d); TC=54.32; TR=59.72
npx hyperframes render -o renders/_mentah.mp4 -q standard -w 4 > "$S/render.log" 2>&1
ffmpeg -y -v error -i renders/_mentah.mp4 -t $TC -an -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 "$S/p1.mp4"
ffmpeg -y -v error -ss $TR -i renders/_mentah.mp4 -an -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 "$S/p2.mp4"
printf "file '$S/p1.mp4'\nfile '$S/p2.mp4'\n" > "$S/list.txt"
ffmpeg -y -v error -f concat -safe 0 -i "$S/list.txt" -c copy "$S/video.mp4"
ffmpeg -y -v error -i renders/_mentah.mp4 -vn -filter_complex "[0:a]atrim=0:$TC,asetpts=PTS-STARTPTS[a0];[0:a]atrim=$TR,asetpts=PTS-STARTPTS[a1];[a0][a1]acrossfade=d=0.12[a]" -map "[a]" -c:a aac -b:a 192k "$S/audio.m4a"
ffmpeg -y -v error -i "$S/video.mp4" -i "$S/audio.m4a" -c copy -shortest renders/_potong.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 renders/_potong.mp4); OFF=$(python3 -c "print(round($D-0.5,2))")
ffmpeg -y -v error -i renders/_potong.mp4 -i "$OUTRO" -filter_complex "[0:v]fps=30,settb=AVTB,setpts=PTS-STARTPTS[a0];[1:v]fps=30,settb=AVTB,setpts=PTS-STARTPTS[a1];[a0][a1]xfade=transition=fade:duration=0.5:offset=$OFF[v];[0:a]aresample=48000[x0];[1:a]aresample=48000[x1];[x0][x1]acrossfade=d=0.5[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k "$OUT"
echo SIAP "$OUT"
