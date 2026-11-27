---
name: ricks-clips-channel
description: chaîne de référence = youtube.com/@RicksClips3000 (pas @RicksClips, vide) ; transcrire par audio + whisper car les sous-titres renvoient 429
metadata:
  type: reference
---

La chaîne modèle (« master », [[workflow-names]]) est https://www.youtube.com/@RicksClips3000/shorts (Gavri, 2026-11-27). `@RicksClips` existe mais est vide.

Les sous-titres auto via yt-dlp renvoient HTTP 429 ; l'audio passe : `yt-dlp -f bestaudio -x --audio-format mp3` puis `whisper --model tiny.en` (script `~/claude-server/ideas-2026-11-27/get_rick.sh`, transcriptions dans `rick/`, leçons dans `rick_lessons.md`).
