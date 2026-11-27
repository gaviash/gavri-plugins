#!/bin/bash
cd ~/claude-server/ideas-2026-11-27/rick
export PATH=/home/linuxbrew/.linuxbrew/bin:$PATH
for id in $(head -16 list.tsv | cut -f1); do
  [ -s "$id.txt" ] && continue
  timeout 120 yt-dlp -q -f bestaudio -x --audio-format mp3 -o "$id.%(ext)s" "https://youtu.be/$id" || { echo "DL FAIL $id"; sleep 20; continue; }
  whisper "$id.mp3" --model tiny.en --language en --output_format txt --output_dir . --fp16 False > /dev/null 2>&1 && echo "OK $id"
  sleep 3
done
echo DONE
