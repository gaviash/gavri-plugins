---
name: reachmora-kit-eval
description: "Évaluation du skill/kit \"cartoon-audio-short\" de ReachMora (YouTube) contre cartoon-3d-short, verdict piocher sans changer de moteur"
metadata:
  node_type: memory
  type: project
  originSessionId: fc91933e-3aeb-5cdc-ba85-2a5ee8a087a1
  modified: 2026-11-08T17:38:51.320Z
---

Le 2026-11-08, test du kit ReachMora (vidéo kDcxEIDC5NA, Drive 19GbJMy2...) dans ~/claude-server/kit-test/. Même lignée que notre skill (toon.ts de mromidev) mais en three.js pur, sans Remotion. Il manque mix.py dans le zip, l'audio contredit son propre SKILL.md, et le rendu tourne à 5,2 s/image en swiftshader.

Verdict de Codex : notre style 7,5/10, son kit 7/10, sa démo Eiffel 8/10 (grâce aux décors habités, et ces décors ne sont pas fournis). Conclusion : piocher rotten()/mossy() de paint.js, les détails de costume de roman.js, quelques gestes de bras et la gravure sur objet creux. Ne pas reprendre le moteur, l'audio ni timing.py. Rapport : ~/claude-server/kit-test/codex_out/report.md, copie sur Drive Shorts/test-kit-reachmora/.

Intégré le 2026-11-08 dans templates/marathon_style après un test avant/après : gestes cheek, temple + tourbillon, thumb, belly, index sur point ; mossOver (0.3 à 0.5), rottenHD, carvedHD. Pas repris : le casque romain (galea) et les joues roses, parce que le style bible exclut le blush.

**Why:** Gavri voulait savoir si ce kit vaut une migration.
**How to apply:** si la question revient, la réponse est de garder [[style-match-goal]] et le marathon_style, puis d'enrichir les décors.
