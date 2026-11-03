#!/usr/bin/env bash
# Usage: [LENGTH_SCALE=0.95] make_voice.sh script.txt out_dir [voice]  -> out_dir/voice.wav + out_dir/words.json ([{w,s,e}])
# Local TTS (Piper, CPU) + word times (Whisper). Voices: ~/.local/share/piper-voices (piper.download_voices <name>).
set -euo pipefail
TXT=$1; OUT=$2; VOICE=${3:-en_US-ryan-high}
VENV=~/.local/share/cartoon-short-venv
mkdir -p "$OUT"
"$VENV/bin/piper" --length-scale "${LENGTH_SCALE:-1}" -m ~/.local/share/piper-voices/$VOICE.onnx -f "$OUT/raw.wav" < "$TXT"
ffmpeg -y -v error -i "$OUT/raw.wav" -ar 48000 -ac 1 "$OUT/voice.wav" && rm "$OUT/raw.wav"
whisper "$OUT/voice.wav" --model small.en --word_timestamps True --output_format json --output_dir "$OUT" >/dev/null 2>&1
"$VENV/bin/python" -c "
import json,sys;d=json.load(open(sys.argv[1]))
json.dump([{'w':x['word'].strip(),'s':round(x['start'],3),'e':round(x['end'],3)} for s in d['segments'] for x in s['words']],open(sys.argv[2],'w'),indent=1)" "$OUT/voice.json" "$OUT/words.json"
rm "$OUT/voice.json"; echo "ok: $OUT/voice.wav $OUT/words.json"
