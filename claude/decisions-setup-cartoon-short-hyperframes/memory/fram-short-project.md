---
name: fram-short-project
description: Short "The Ship Built to Get Stuck" (Nansen, Fram) : livré totalement (confirmé par Gavri le 2026-11-10), historique v1 à v2.1 et emplacements des fichiers
metadata:
  type: project
---

Script v7 (201 mots) et voix N (72,6 s, `voice_fish/N`, `lines_v7.tsv`) validés par Gavri le 2026-11-08. Dossier `~/claude-server/fram-short/` : SCRIPT.md (faits, découpage), `audio/fram_audio.py` (sons CC0 de `audio/src/manifest.py`, crédits `audio/CREDITS.md`, musique vibes très légère -24 LU, SFX -9 LU), `review/` (animatics + planches), revues Codex `codex_video_review_v1.md` / `_v2.md` (session `01a1bbbb-d8cd-77b2-8859-598a109b4dd2`). Code : `~/remotion-shorts/src/videos/fram/` (composition `FramShort`, 24 plans ; fram3d.ts navires/glace, framfx.ts inserts, cast.ts, world.ts, story.ts). Rendu animatic : `render_anim.sh` (scale 0.5, ~8 min). Drive : `Shorts/Fram/`.

**Why:** Gavri a dit « Tu peux y aller » après validation de la voix N ; dynamisme du skill, revues Codex et bruitages libres exigés.
**How to apply:** continuer la boucle animatic -> revue Codex (resume) -> corrections, puis rendu final 1080p, sous-titres, QA, density_check, Drive. Related: [[audio-style-fram]], [[codex-full-bypass]].

V1 livrée le 2026-11-08 : `~/claude-server/fram-short/final.mp4` (72,9 s, 1080x1920, -14,4 LUFS) ; master sans sous-titres `nosubs.mp4`, rendu 3D `~/remotion-shorts/out/fram/video.mp4`, sous-titres `subs.ass` (depuis `voice/words_subs.json`) ; Drive `Shorts/Fram/The Ship Built to Get Stuck v1.mp4`. Revues Codex : 5,5 -> 6,5 -> 7 (animatics) -> 8/10 (final). density_check : images fixes 9,6 %, mouvement faible 17,9 % (FAIL connus, Codex : pas de nouvelles coupes). Pour corriger un plan : rendre ses images avec `--frames` et recoller (étape 10 du skill).
- v2 rendue le 2026-11-09 : `~/claude-server/fram-short/v2/final_v2.mp4` (composition FramFx, orbite caméra, effets, flancs jaunes qui brillent, 6 mots-clés en couleur ; alive : 13,2 → 0 % d'images mortes, 29,3 → 4,9 % presque figées). Sur Drive le 2026-11-09 : `Shorts/Fram/The Ship Built to Get Stuck v2.mp4` (envoyée avec rclone). Pas encore revue par Codex (crédits épuisés).
- v2.1 (nouveau hook visuel : Nansen fier, arrêt net sur STUCK avec flash, éclats et givre, marin choqué avec « ! ») sur Drive le 2026-11-09 : `Shorts/Fram/The Ship Built to Get Stuck v2.1 (nouveau hook).mp4`. La v2 reste à côté.
- Hook seul sur Drive : `Shorts/Fram/Hook v2.1 (seul).mp4` (3,5 s) ; v2.1 complète remplacée le 2026-11-09 à 14h47 (hook avec dynamisme + bruitages : impact STUCK, whooshs, pop). Ancien mix gardé dans `audio/mix_v1.wav`, ancien script `audio/fram_audio_v1.py`.

**Statut 2026-11-10 :** Gavri confirme le film livré totalement. Plus rien en attente ; les « prochaines étapes » et attentes d'avis ci-dessus sont caduques.
