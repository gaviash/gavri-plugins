#!/bin/bash
cd ~/remotion-shorts; export TEMP=~/remotion-tmp TMP=~/remotion-tmp REMOTION_TMP=~/remotion-tmp; rm -f out/ice/P_DONE out/ice/P_FAILED
if COMP=IceShort GL=angle-egl node scripts/render-ranges.mjs out/ice/parts "0-118,1386-1864"; then touch out/ice/P_DONE; else touch out/ice/P_FAILED; fi
