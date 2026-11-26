#!/usr/bin/env bash
# Detached finisher (independent of Claude/SSH): waits for the 1080p render, muxes the sound, runs QA, uploads to Drive.
# Status in ~/whale-short/finish.log
LOG=~/whale-short/finish.log; O=~/remotion-shorts/out/whale
echo "$(date +%T) waiting for render (pid 823390)" >> $LOG
while kill -0 823390 2>/dev/null; do sleep 30; done
sleep 5
if [ ! -s $O/video.mp4 ]; then echo "$(date +%T) FAILED: no video.mp4 (see $O/render.log)" >> $LOG; exit 1; fi
echo "$(date +%T) render done, muxing" >> $LOG
ffmpeg -v error -y -i $O/video.mp4 -i ~/whale-short/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest $O/final.mp4 >> $LOG 2>&1 || { echo "$(date +%T) FAILED: mux" >> $LOG; exit 1; }
cd ~/remotion-shorts && ~/.local/share/cartoon-short-venv/bin/python scripts/short_qa.py $O/final.mp4 $O/qa $O/shots.json > $O/qa.log 2>&1
echo "$(date +%T) QA done ($O/qa.log)" >> $LOG
rclone copy $O/final.mp4 "drive:Shorts/The Whale That Went Up/" >> $LOG 2>&1 && echo "$(date +%T) UPLOADED to drive:Shorts/The Whale That Went Up/final.mp4" >> $LOG || echo "$(date +%T) FAILED: rclone upload" >> $LOG
echo "$(date +%T) DONE" >> $LOG
