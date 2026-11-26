---
name: skill-publish-claude-branch
description: Publier le skill cartoon-3d-short sur gaviash/gavri-plugins : le contenu sur la branche claude, puis la branche codex pointe vers ce commit
metadata:
  type: feedback
---

Pour « commit + push » du skill cartoon-3d-short : rsync vers `plugins/personal-skills/skills/cartoon-3d-short/` de gaviash/gavri-plugins, monter la version dans `plugin.json` et `claude/inventory.json`, puis pousser sur la branche **claude** uniquement.

**Why:** Gavri, 2026-11-14 : il a arrêté la publication sur la branche codex (« il faut le mettre sur la branche claude »). L'origin locale du skill (mromidev/claude-animated-shorts) refuse l'écriture (403).
**How to apply:** d'abord la branche claude. Ensuite, quand Gavri le demande (fait le 2026-11-14), mettre à jour la branche codex : `codex/inventory.json` (ref, version, note avec le lien vers la branche claude), README, puis `scripts/check_inventory.py`. La branche codex ne copie pas les fichiers du skill. Modèle : `~/claude-server/publish_skill_1.8.0.sh` (partie claude seulement). Dernière version publiée : 1.11.0 (claude 4daf737, codex 1f930eb).
