#!/bin/bash
cd "$(dirname "$0")"; P=~/.local/share/cartoon-short-venv/bin/python; O=tests/out3; J=79d0bd3e4e5444b18f7b6d89b5927bf1; mkdir -p $O; rm -f $O/DONE $O/FAILED; export PATH=/home/linuxbrew/.linuxbrew/bin:$PATH; T=~/.claude/skills/cartoon-3d-short/templates/scripts
for k in A B C; do $P make_fish_lines.py lines.tsv $O/jordan_phrases_$k --voice $J --temperature 0.85 2>&1 | tail -2 | cut -c1-200 || { touch $O/FAILED; exit 1; }; done
for d in $O/*/; do d=${d%/}; [ -f $d/words.json ] || continue
  whisper $d/voice.wav --model small.en --word_timestamps True --output_format json --output_dir $d --language en >/dev/null 2>&1
  python3 $T/make_subs.py $d/words.json $d/subs.ass 16 >/dev/null
  /usr/bin/ffmpeg -v error -y -f lavfi -i color=c=0x25324a:s=540x960:r=30 -i $d/voice.wav -vf "ass=$d/subs.ass:original_size=1080x1920" -shortest -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 160k $d.mp4
done; touch $O/DONE; echo done
