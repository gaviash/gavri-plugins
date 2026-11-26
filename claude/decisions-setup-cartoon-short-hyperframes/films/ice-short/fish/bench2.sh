#!/bin/bash
# Round 2: full script, a direction on every sentence. Four voices, two sets of cues, 4 at a time (the API allows 5).
cd "$(dirname "$0")"; P=~/.local/share/cartoon-short-venv/bin/python; O=tests/out2; mkdir -p $O; rm -f $O/DONE
export PATH=/home/linuxbrew/.linuxbrew/bin:$PATH
run() { n=$1; id=$2; st=$3; sp=$4; $P make_fish_voice.py tests/full_$st.txt $O/${n}_$st --voice $id --speed $sp --temperature 0.85 2>&1 | cut -c1-200; }
export -f run; export O P
{ for st in punchy deadpan; do echo "adrian bf322df2096a46f18c579d0baa36f41d $st 1.15"; echo "ethan 536d3a5e000945adb7038665781a4aca $st 1"; echo "jordan 79d0bd3e4e5444b18f7b6d89b5927bf1 $st 1"; echo "storyteller e686ae649ee44f219a108aacba206c1a $st 1"; done; } | xargs -P 4 -L 1 bash -c 'run "$0" "$1" "$2" "$3"'
T=~/.claude/skills/cartoon-3d-short/templates/scripts
for d in $O/*/; do d=${d%/}; [ -f $d/words.json ] || continue
  whisper $d/voice.wav --model base.en --word_timestamps True --output_format json --output_dir $d --language en >/dev/null 2>&1
  python3 $T/make_subs.py $d/words.json $d/subs.ass 16 >/dev/null
  /usr/bin/ffmpeg -v error -y -f lavfi -i color=c=0x25324a:s=540x960:r=30 -i $d/voice.wav -vf "ass=$d/subs.ass:original_size=1080x1920" -shortest -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 160k $d.mp4
done
touch $O/DONE; echo bench done
