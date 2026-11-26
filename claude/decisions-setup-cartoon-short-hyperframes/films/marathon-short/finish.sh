#!/bin/bash
# full 1080p render -> mix -> subs -> master; marker files in out/marathon
cd ~/remotion-shorts && export TEMP=~/remotion-tmp TMP=~/remotion-tmp REMOTION_TMP=~/remotion-tmp
rm -f out/marathon/FDONE out/marathon/FFAILED
npx remotion render src/index.ts MarathonShort out/marathon/video.mp4 --codec h264 --crf 16 --scale 1 --gl=angle-egl || { touch out/marathon/FFAILED; exit 1; }
cd ~/claude-server/marathon-short && V=~/remotion-shorts/out/marathon/video.mp4
/usr/bin/ffmpeg -y -v error -i $V -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k film_nosubs.mp4 && /usr/bin/ffmpeg -y -v error -i $V -i audio/mix.wav -vf ass=subs.ass -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k final.mp4 && touch ~/remotion-shorts/out/marathon/FDONE || touch ~/remotion-shorts/out/marathon/FFAILED
