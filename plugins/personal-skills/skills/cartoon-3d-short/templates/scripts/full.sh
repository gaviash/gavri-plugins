#!/bin/bash
# full 1080p render of the restyled film in chunks (one failing chunk doesn't lose the rest) -> mix -> subs
cd ~/remotion-shorts; export TEMP=~/remotion-tmp TMP=~/remotion-tmp REMOTION_TMP=~/remotion-tmp; O=out/style/full; mkdir -p $O; rm -f $O/DONE $O/FAILED $O/list.txt
LAST=$1; S=300
for ((a=0; a<=LAST; a+=S)); do b=$((a+S-1)); ((b>LAST)) && b=$LAST
  [ -s $O/p_$a.mp4 ] || npx remotion render src/index.ts MarathonStyle $O/p_$a.mp4 --codec h264 --crf 16 --scale 1 --gl=angle-egl --timeout=120000 --frames=$a-$b > $O/p_$a.log 2>&1 || { echo "chunk $a-$b failed"; touch $O/FAILED; exit 1; }
  echo "file p_$a.mp4" >> $O/list.txt; echo "chunk $a-$b ok"
done
/usr/bin/ffmpeg -y -v error -f concat -safe 0 -i $O/list.txt -c copy $O/video.mp4 || { touch $O/FAILED; exit 1; }
M=${MIX:-~/claude-server/marathon-short/audio/mix.wav}; SUB=${SUBS:-$HOME/claude-server/marathon-short/subs_v7.ass} # set MIX and SUBS for another film
/usr/bin/ffmpeg -y -v error -i $O/video.mp4 -i $M -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k $O/nosubs.mp4
/usr/bin/ffmpeg -y -v error -i $O/video.mp4 -i $M -vf "ass=$SUB" -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 16 -c:a aac -b:a 256k $O/final.mp4 && touch $O/DONE || touch $O/FAILED
