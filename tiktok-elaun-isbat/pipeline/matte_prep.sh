#!/usr/bin/env bash
# alpha.mkv (RVM) -> alpha2.mkv: erode 1 px, soften, and merge the desk mask (keeps table + tablet).  usage: matte_prep.sh alpha.mkv tablemask.png out.mkv
ffmpeg -nostdin -v error -y -i "$1" -loop 1 -framerate 30 -i "$2" -filter_complex \
 "[0:v]format=gray,erosion,gblur=sigma=0.9[a];[1:v]format=gray[tm];[a][tm]blend=all_mode=lighten:shortest=1[am]" -map "[am]" -c:v ffv1 -pix_fmt gray "$3"
