# Codex : commencer ici

Pour reproduire la configuration de Gavri, lire [codex/INSTALL.md](codex/INSTALL.md), puis suivre toutes les entrées de [codex/inventory.json](codex/inventory.json).

Cette branche est une recette de réinstallation. Ne pas l'ajouter comme marketplace. Le catalogue ChatGPT reste sur la branche `chatgpt/selected-integrations-20261018` et la configuration Claude Code sur `claude`.

## Maintenance

- Examiner la configuration Codex actuelle, les dossiers de skills personnels, le verrou des skills, `codex plugin list --json` et les MCP personnalisés. Les plugins de compte ne figurent pas forcément dans `config.toml`.
- Tenir l'inventaire JSON, le tableau du README et le guide à jour ensemble. Une entrée par ensemble ; lister ses sous-skills dans `covers_skills` pour contrôler la couverture.
- Préférer les sources amont vérifiées (GitHub avec commit, npm avec version, annuaire avec identifiant). Conserver le contenu local seulement sans source connue, avec son SHA-256. Ne pas ajouter de copies de caches ou de gros packages.
- Conserver les exclusions demandées : Base44 et les composants intégrés à Codex. PDF et Playwright sont des skills personnels ajoutés ; leur copie intégrée éventuelle ne doit pas être réinstallée en double.
- Ne jamais exporter les secrets, connexions de compte, conversations, autorisations de commandes, projets approuvés ou validations de hooks d'une machine.
- Une maintenance du dépôt n'autorise pas à installer les outils sur la machine courante. Une demande de restauration autorise les étapes nécessaires décrites dans le guide, sous les permissions de la session cible.
- Ne pas ajouter d'attribution automatique aux commits ou aux PR.
- Vérifier avec `python scripts/check_inventory.py`, puis publier les changements autorisés sur `codex`. Ne pas modifier les branches `main`, `claude` ou ChatGPT sans demande.
