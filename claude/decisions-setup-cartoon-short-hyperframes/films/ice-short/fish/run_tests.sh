#!/bin/bash
# Round 1: four generic narrators, neutral. Round 2: three directions on the first two voices. Round 3: the name. Free model. Results: fish/tests/out/.
cd "$(dirname "$0")"; P=~/.local/share/cartoon-short-venv/bin/python; O=tests/out; mkdir -p $O
declare -A V=([adrian]=bf322df2096a46f18c579d0baa36f41d [ethan]=536d3a5e000945adb7038665781a4aca [jordan]=79d0bd3e4e5444b18f7b6d89b5927bf1 [storyteller]=e686ae649ee44f219a108aacba206c1a)
for n in adrian ethan jordan storyteller; do $P make_fish_voice.py tests/neutral.txt $O/1_${n}_neutral --voice ${V[$n]} || exit 1; done
for n in adrian ethan; do for t in directed_light directed_precise directed_storyteller; do $P make_fish_voice.py tests/$t.txt $O/2_${n}_$t --voice ${V[$n]} || exit 1; done; done
$P make_fish_voice.py tests/frederic.txt $O/3_adrian_frederic --voice ${V[adrian]}
