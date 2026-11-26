#!/bin/bash
cd ~/remotion-shorts
export REMOTION_TMP=~/remotion-tmp TEMP=~/remotion-tmp TMP=~/remotion-tmp
rm -f out/fram/anim.DONE out/fram/anim.FAILED
if npx remotion render src/index.ts FramShort out/fram/anim_raw.mp4 --codec h264 --crf 22 --scale 0.5 --gl=angle-egl; then
  /usr/bin/ffmpeg -v error -y -i out/fram/anim_raw.mp4 -i ~/claude-server/fram-short/voice/voice48.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 160k -shortest out/fram/anim.mp4 && touch out/fram/anim.DONE
else touch out/fram/anim.FAILED; fi
