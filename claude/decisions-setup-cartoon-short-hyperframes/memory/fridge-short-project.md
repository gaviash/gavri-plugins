---
name: fridge-short-project
description: Short frigo ouvert (histoire inventée) : livré totalement (confirmé par Gavri le 2026-11-10) ; garde les leçons hook, extérieur premium et options Codex
metadata:
  type: project
---

Choisi par Gavri le 2026-11-09 parmi les idées par mode (ideas-2026-11-09/). Script : `~/claude-server/fridge-short/SCRIPT.md` (sources, plan comique, hooks, contrôles), texte nu `SCRIPT_final.txt` (230 mots, ~65 s), `lines.tsv`, `keys.txt`. Version Claude et version Codex écrites séparément puis fusionnées, relecture Codex `codex_review_merge.md`.

**Why:** Gavri a demandé que j'écrive ma propre version en plus de celle de Codex ; il a retiré la chute sur le chat et choisi ma ligne 2 ("It's the hottest day of the summer...").
**How to apply:** pas de fin sur le chat. La fin de la fenêtre reste honnête (le côté chaud rejette dehors, jamais "ça refroidit bien"). Prochaine étape après validation : voix Fish, 3 prises. Related: [[ideas-backlog]], [[fish-audio-voice]], [[codex-full-bypass]].

Voix (2026-11-09) : prise I choisie ; finale dans `voice/` (65,0 s, 3,52 mots/s), sur Drive `Shorts/fridge/fridge_voice_I_final.mp3`. Toutes les prises sont dans `Shorts/fridge/` (Gavri veut un dossier par film). Gavri a retiré "Inside the fridge" et voulu de petites respirations entre les phrases de l'explication.

Hook (Gavri, 2026-11-09) : il est content au début (il vit sa vie), et dès qu'il ouvre la porte la chaleur le frappe : plus du tout content, très surpris comme le chat (yeux exorbités, bouche ouverte, bras en l'air, il vire au rouge, sueur qui gicle, petit « ! »), puis abattu. Leçon générale : le jeu du personnage doit basculer nettement sur le mot fort, jamais la même expression tout un plan. Hook v2 sur Drive `Shorts/fridge/fridge_hook_v2.mp4`.

Image (2026-11-10) : 7 rounds de revue Codex (mistakes_round_1..7.md dans fridge-short/), image verrouillée sur anim8 (Drive `Shorts/fridge/fridge_animatic_v8.mp4`). Code dans ~/remotion-shorts/src/videos/fridge/ (story.ts caméras, cast.ts jeu et effets, helpers onCard/handAt pour poser les mains sur les objets, cordFx pour les câbles). Son : `fridge-short/audio/fridge_audio.py` (sons CC0 Openverse, CREDITS.md). Final : `remotion-shorts/out/fridge/final/` puis Drive `fridge_final_v1.mp4`.

Extérieur (Gavri, 2026-11-10) : le rendu dehors était fade (soleil à contre-jour). Il veut un rendu premium aussi beau que l'intérieur : belle lumière, belle saturation, MAIS une colorimétrie contrastée et agréable, jamais criarde (comme Ricks Clips). Solution : preset `summer` (soleil chaud derrière la caméra, ombres froides bleu-violet profondes), palette calme avec quelques accents vifs, ombres de feuillage tachetées, lumière locale de l'objet chaud.

Codex (2026-11-10) : `codex exec` se figeait au démarrage à cause d'un plugin de ~/.codex/config.toml (pas Apify seul). Lancer avec `--ignore-user-config -c model="gpt-6.1-sol" -c model_reasoning_effort="high"` (et stdin fermé ou prompt sur stdin).

**Statut 2026-11-10 :** Gavri confirme le film livré totalement. Plus rien en attente ; les « prochaines étapes » et attentes d'avis ci-dessus sont caduques.
