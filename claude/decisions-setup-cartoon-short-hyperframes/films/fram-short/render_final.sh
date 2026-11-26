#!/bin/bash
cd ~/remotion-shorts
export REMOTION_TMP=~/remotion-tmp TEMP=~/remotion-tmp TMP=~/remotion-tmp
rm -f out/fram/final.DONE out/fram/final.FAILED
if npx remotion render src/index.ts FramShort out/fram/video.mp4 --codec h264 --crf 16 --scale 1 --gl=angle-egl; then touch out/fram/final.DONE; else touch out/fram/final.FAILED; fi
