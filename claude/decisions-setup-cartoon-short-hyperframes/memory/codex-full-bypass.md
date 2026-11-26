---
name: codex-full-bypass
description: Les reviews de script et de vidéo des shorts vont à Codex, jamais à un agent Opus; Codex se lance en bypass complet
metadata:
  type: feedback
---

Lancer Codex avec `~/.npm-global/bin/codex exec --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox` (le binaire n'est pas dans le PATH de l'agent).

**Why:** Gavri l'a demandé explicitement le 2026-11-04 après un premier passage en `-s read-only`.
**How to apply:** pour toute sollicitation de Codex, ne pas ajouter de restriction de sandbox ; préciser dans le prompt ce qui ne doit pas être modifié.

Les reviews de script et de vidéo des shorts cartoon vont à Codex, pas à un agent Opus (Gavri, 2026-11-04, inscrit dans le skill).

Chaque prompt Codex (idées, script, review) commence par lui demander de lire le skill `~/.claude/skills/cartoon-3d-short/SKILL.md` et les références utiles, pour qu'il ait tout le contexte (Gavri, 2026-11-08, inscrit dans le skill).
