#!/bin/bash
cd ~/claude-server/fridge-short
PY=~/.local/share/cartoon-short-venv/bin/python
S=~/.claude/skills/cartoon-3d-short/templates/scripts/make_fish_lines.py
for T in G H I; do
  $PY $S lines.tsv voice_fish/$T --voice 536d3a5e000945adb7038665781a4aca --temperature 0.85 --top-p 0.8 || { echo "FAILED $T"; exit 1; }
done
echo VOICE_DONE
