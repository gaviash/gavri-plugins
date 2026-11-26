#!/bin/bash
cd ~/remotion-shorts && export TEMP=~/remotion-tmp TMP=~/remotion-tmp REMOTION_TMP=~/remotion-tmp
rm -f out/marathon/RDONE out/marathon/RFAILED
if npx remotion render src/index.ts MarathonShort out/marathon/video.mp4 --codec h264 --crf 16 --scale 1 --gl=angle-egl; then touch out/marathon/RDONE; else touch out/marathon/RFAILED; fi
