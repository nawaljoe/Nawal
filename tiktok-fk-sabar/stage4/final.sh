set -e
O=/root/.claude/uploads/1741425c-27bc-5669-ab55-9d3ff270c175/a75d62a5-FK_OUTRO.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 main_v3.mp4)
OFF=$(python3 -c "print(round($D-0.5,3))")
ffmpeg -y -loglevel error -i main_v3.mp4 -i main_audio_music.wav -i $O -filter_complex "[0:v]fps=30,format=yuv420p[a];[2:v]fps=30,format=yuv420p[b];[a][b]xfade=transition=fade:duration=0.5:offset=$OFF[v];[1:a]apad=whole_dur=$D,aresample=48000[ma];[2:a]aresample=48000,aformat=channel_layouts=stereo[oa];[ma]aformat=channel_layouts=stereo[ma2];[ma2][oa]acrossfade=d=0.5[aout]" -map "[v]" -map "[aout]" -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart final_tiktok_v3.mp4
echo FINALDONE
