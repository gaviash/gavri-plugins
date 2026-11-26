#!/bin/bash
# Fram v2: full-res FramFx render + the v1 mix (timing unchanged) + subtitles with coloured keywords
set -e
cd ~/claude-server/fram-short/v2
V=~/remotion-shorts/out/fram_fx/video_v2.mp4
/usr/bin/ffmpeg -nostdin -loglevel error -y -i $V -i ../audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest nosubs_v2.mp4
python3 ~/.claude/skills/cartoon-3d-short/templates/scripts/make_subs.py ../voice/words_subs.json subs_v2.ass 16 keys.txt
# as in v1: from 66.98 s the subtitles go up to 1350 (the map's labels sit at the bottom)
python3 -c "import re;p='subs_v2.ass';L=open(p).read().split('\\n');open(p,'w').write('\\n'.join(l.replace('pos(540,1470)','pos(540,1350)') if l.startswith('Dialogue') and l.split(',')[1]>='0:01:06.98' else l for l in L))"
/usr/bin/ffmpeg -nostdin -loglevel error -y -i nosubs_v2.mp4 -vf ass=subs_v2.ass -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a copy final_v2.mp4
/usr/bin/ffprobe -v error -show_entries format=duration -of csv=p=0 final_v2.mp4
