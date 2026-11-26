---
name: transcription-tools
description: trois outils de timecodes sur le PC (API Fish, openai-whisper, whisper.cpp de HyperFrames) et le piège des droits de ~/.cache
metadata:
  type: reference
---

- Voix Fish des shorts : les timecodes (`words.json`) viennent de l'API Fish (`with-timestamp`), sans transcription.
- openai-whisper (Homebrew, commande `whisper`, modèles dans `~/.cache/whisper`) : voix Piper, contrôle des timings.
- whisper.cpp : compilé par HyperFrames dans `~/.cache/hyperframes/whisper/whisper.cpp/build/bin/whisper-cli`.

Le 2026-11-26, après la mise à jour en 0.9.99, `doctor` affichait « whisper-cpp Not found » : HyperFrames refuse un `~/.cache` modifiable par le groupe. Corrigé avec `chmod go-w ~/.cache ~/.cache/hyperframes`, sans variable. Documenté dans `claude/HYPERFRAMES.md` (section 2) de gavri-plugins. Related: [[fish-audio-voice]], [[sound-sources]].
