# Maintenance de la branche `claude`

> **Agent Claude Code : pour restaurer la config, suis [claude/INSTALL.md](claude/INSTALL.md).**

| Changement | Fichiers à mettre à jour ensemble |
| --- | --- |
| Ajout ou retrait d'un outil | `claude/inventory.json` (`base`, `tier`), tableau des bases de `claude/INSTALL.md`, `README.md`, `INVENTAIRE.md`, `claude/settings.json` si c'est un plugin |
| Nouvelle base | `bases` de l'inventaire, les trois tableaux ci-dessus, `config/bases.json` sur `main` |
| Skill maison modifié | copie dans `plugins/personal-skills/skills/`, version dans `plugins/personal-skills/plugin.json` et dans l'inventaire |
| Mise à jour de HyperFrames | `claude/HYPERFRAMES.md` (version, section 4) et l'inventaire |

- Lancer `python -m unittest discover -s tests` avant chaque commit : un test vérifie que chaque outil de l'inventaire figure dans `INSTALL.md`, `README.md` et `INVENTAIRE.md`.
- Un outil retiré à la demande de l'utilisateur sort aussi du côté Codex et entre dans `removed`.
- `INVENTAIRE.md` s'écrit à la main sur cette branche. `scripts/export_config.py` et `scripts/sync_humanizer.py` servent la branche `main` (Codex) : ne pas les lancer ici.
- Ne versionner ni secret, ni jeton, ni historique, ni `settings.local.json`. Conserver les licences des contenus tiers.
- Jamais de co-auteur Claude dans les commits ni dans les PR.
