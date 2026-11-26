---
name: marathon-short-project
description: "Short marathon 1904 \"He Won Olympic Gold on Rat Poison\" : livré totalement (confirmé par Gavri le 2026-11-10), historique V5 à V7 et emplacements des fichiers"
metadata:
  node_type: memory
  type: project
  originSessionId: aee96d31-f9aa-562f-8c54-c70d476f411a
  modified: 2026-11-10T13:39:57.590Z
---

Script et narration validés le 2026-11-06 : `~/claude-server/marathon-short/SCRIPT.md` et `lines.tsv`. Construit sur le livre de Lucas (1905), lu directement. V5 : ~/claude-server/marathon-short/final.mp4, Drive Shorts/Marathon 1904 v5 master.mp4 (privé, sans lien), code ~/remotion-shorts/src/videos/marathon (MarathonShort).

**Why:** Gavri a demandé une true story accrocheuse et interessante, avec des idées de Codex et de l'inspiration internet, en suivant le skill. Alice Roosevelt, les pommes et la sieste ont été retirés car contestés.
**How to apply:** ne pas réintroduire ces récits sans source primaire. Prochaine étape : Gavri a validé Ethan et demandé de vrais sons CC0 avec musique très basse (fait). Personne d autre que lui ne peut écouter : son avis sur le son est attendu. Related: [[video-length-65s]], [[codex-full-bypass]], [[fish-audio-voice]].

V6 (2026-11-06, Drive Shorts/Marathon 1904 v6 master.mp4, miniature et DESCRIPTION.txt dans le dossier du projet) : Gavri a jugé le script trop compliqué et a choisi un script très simple, un seul fil sur Thomas Hicks. Facteur, pêches, Lorz nommé et révélation « one man » retirés volontairement. Ancienne version : ~/claude-server/marathon-short/old_v5/.

**V7, 2026-11-07 :** explication de la strychnine validée par Gavri, voix `voice/` (182 mots, 65,1 s), son `audio/mix.wav`, sous-titres `subs_v7.ass`, code `src/videos/marathon_style/` (composition `MarathonStyle`). Pilote de 29,6 s au nouveau style sur Drive : `Shorts/Marathon V7 pilote style.mp4`, validé visuellement par Codex (session `01a1b799-54d4-7fe2-b9cc-b5451bf95158`, à reprendre dans la même conversation), en attente de l'écoute et de l'avis de Gavri avant de refaire tout le film. Sauvegardes V6 : `lines_v6.tsv`, `voice_v6_backup/`, `audio/v6/`. Le V6 livré reste `final.mp4`.

**Refonte complète (2026-11-07/08) :** Gavri a demandé de refaire tout le film au style de la chaîne, par passes, et de modifier le skill au besoin. Passes 1 à 3 appliquées au code `marathon_style` (ambiances, décors peints, caméra plus loin, fondus en mouvement). Rendu complet par morceaux : `~/remotion-shorts/out/style/full.sh 1964` → `out/style/full/final.mp4`. Ensuite : vérification en mouvement, Codex (même session), passes, puis report dans le skill. Skill 1.7.0 (état du pilote) publié le 2026-11-08 sur gavri-plugins, branches `claude` (92fbb01) et `codex` (entrée d'inventaire) ; les passes 1 à 3 n'y sont pas encore.

**V7 terminé le 2026-11-08 :** film complet au nouveau style validé par Codex à 8,5/10 (8 relectures dans la session Codex `01a1b799-…`, de 6,5 à 8,5). Fichiers : `~/claude-server/marathon-short/final_v7.mp4`, `miniature.jpg` (scène thumb de `marathon_style`, base 60), `DESCRIPTION.txt` ; sur Drive `Shorts/Marathon 1904 V7 master.mp4`, `… V7 miniature.jpg`, `… V7 description.txt`. Sous-titres réduits (Ubuntu 76) dans `subs_v7.ass` (sauvegarde `subs_v7_backup.ass`). Skill 1.8.0 commité en local (64777c0) et copié pour Codex, mais pas publié : le jeton GitHub a expiré ; `~/claude-server/publish_skill_1.8.0.sh` publie les branches claude et codex après `gh auth login`. Personne n'a écouté le son de cette version.

**Statut 2026-11-10 :** Gavri confirme le film livré totalement. Plus rien en attente ; les « prochaines étapes » et attentes d'avis ci-dessus sont caduques. Ménage disque du même jour à la demande de Gavri : `old_v5/`, `voice_bench/` et `voice_v6_backup/` supprimés (le V5 reste sur Drive).
