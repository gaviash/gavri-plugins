#!/bin/bash
cd ~/remotion-shorts && export TEMP=~/remotion-tmp TMP=~/remotion-tmp REMOTION_TMP=~/remotion-tmp; O=out/marathon; rm -f $O/SDONE $O/SFAILED
npx remotion render src/index.ts MarathonShort $O/p24.mp4 --frames=1102-1151 --codec h264 --crf 16 --scale 1 --gl=angle-egl || { touch $O/SFAILED; exit 1; }
/usr/bin/ffmpeg -y -v error -i $O/video.mp4 -i $O/p24.mp4 -filter_complex "[0:v]trim=end_frame=1102,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=1152,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1[v]" -map "[v]" -c:v libx264 -crf 16 -pix_fmt yuv420p $O/video_s.mp4 && mv $O/video_s.mp4 $O/video.mp4
cd ~/claude-server/marathon-short; V=~/remotion-shorts/$O/video.mp4
/usr/bin/ffmpeg -y -v error -i $V -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k film_nosubs.mp4 && /usr/bin/ffmpeg -y -v error -i $V -i audio/mix.wav -vf ass=subs.ass -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k final.mp4 && /usr/bin/ffmpeg -y -v error -i final.mp4 -c:v libx264 -crf 24 -preset slow -c:a copy marathon_v4_apercu.mp4
PY=~/.local/share/cartoon-short-venv/bin/python; T=~/.claude/skills/cartoon-3d-short/templates/scripts; rm -rf qa; $PY $T/short_qa.py film_nosubs.mp4 qa shots.json >/dev/null 2>&1; $PY $T/density_check.py final.mp4 > density.txt 2>&1
R=~/.local/bin/rclone; $R copyto final.mp4 "drive:Shorts/Marathon 1904 v4 Ethan master.mp4" --retries 5; $R copyto marathon_v4_apercu.mp4 "drive:Shorts/Marathon 1904 v4 Ethan apercu.mp4" --retries 5
touch ~/remotion-shorts/$O/SDONE
