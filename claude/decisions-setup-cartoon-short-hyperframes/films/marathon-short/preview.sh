#!/bin/bash
cd ~/remotion-shorts && export TEMP=~/remotion-tmp TMP=~/remotion-tmp REMOTION_TMP=~/remotion-tmp
rm -f out/marathon/DONE out/marathon/FAILED
if npx remotion render src/index.ts MarathonShort out/marathon/preview.mp4 --codec h264 --crf 24 --scale 0.5 --gl=angle-egl; then touch out/marathon/DONE; else touch out/marathon/FAILED; fi
