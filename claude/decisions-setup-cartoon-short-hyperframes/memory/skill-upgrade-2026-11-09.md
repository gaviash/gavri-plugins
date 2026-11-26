---
name: skill-upgrade-2026-11-09
description: Mise à niveau du skill cartoon-3d-short le 2026-11-09 (veille master/nicole/animated) : règles, outils de contrôle, effets, état et suite
metadata:
  type: project
---

Le 2026-11-09, après la veille Ricks Clips (master) et les kits nicole et animated, le skill a été nettoyé (SKILL.md environ 3 400 mots, ERRORS.md, LEGACY.md) puis complété.
- Outils dans `templates/scripts/` : `alive.py`, `check_film.py` (avant chaque animatic, avec `check_status.md`), `film_manifest.py`, `key_frames.py`, cache Fish signé.
- Effets dans `templates/marathon_style/` : `Place.tint` et `fxHalo`, `flick`, `warpU`, `cascade`, `fxTrail`, et `chain()` qui pousse toujours.
- Essai sur la copie de Fram `~/remotion-shorts/src/videos/fram_fx` (composition FramFx, le film livré n'est pas touché) : les images mortes passent de 25-61 % à 0 % sur 4 plans, surtout grâce à la caméra.
- Suivi détaillé : `~/ref-compare/AMELIORATIONS_SKILL.md`, section « État ». Rien n'est commité dans le dépôt du skill (des changements non commités d'une session précédente y sont mêlés).

**Why:** Gavri veut copier le dynamisme de master (« mouvement perpétuel ») et un skill plus court et clair.
**How to apply:** pour le prochain film, suivre le pipeline mis à jour (3 options notées, PLAN.md mot fort → effet, check_film, alive). Fait ensuite : les éclairs (voile dans Bridge.tsx) et le crayon sur la carte. Reste : refaire la mise en scène pour agrandir les personnages qui jouent, et le lot 4 (un nouveau film, ou Fram v2). Lié à [[workflow-names]], [[style-match-goal]], [[ref-study-many-excerpts]].
- Mots-clés en couleur dans les sous-titres : faits le 2026-11-09 à la demande de Gavri (`make_subs.py ... keys.txt`, essai `~/ref-compare/subs_keys/fram_keys.mp4`).
- Fram v2 lancé le 2026-11-09 (FramFx + orbite caméra + éclats P10 + flancs jaunes qui brillent + mots-clés en couleur), assemblage `~/claude-server/fram-short/v2/assemble.sh`. Reporté dans le skill : `orbit()` (story.ts), `fxShine` (toon.ts), 2 règles DENSITY.
- Hook visuel (Gavri, 2026-11-09) : règle dans SKILL.md, catalogue DENSITY « Visual hook », champ du plan de comédie STAGING, contrôle W-hook-images dans check_film.
