#!/bin/bash
cd ~/remotion-shorts; export TEMP=~/remotion-tmp TMP=~/remotion-tmp REMOTION_TMP=~/remotion-tmp
rm -f out/ice/DONE out/ice/FAILED
if npx remotion render src/index.ts IceShort out/ice/video.mp4 --codec h264 --crf 16 --scale 1 --gl=angle-egl; then touch out/ice/DONE; else touch out/ice/FAILED; fi
