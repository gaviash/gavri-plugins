# Maintenance du catalogue

Ce dépôt privé est la source de distribution des plugins personnels de Gavri.

- Un plugin par dossier `plugins/<nom>`, déclaré dans `.agents/plugins/marketplace.json`.
- Conserver les licences et l'origine des contenus tiers. Humanizer vient de `blader/humanizer`.
- Ne pas importer de secrets, de configuration de connexion, d'historique ou de cache Codex.
- Pour Humanizer, lancer `python scripts/sync_humanizer.py`, examiner le diff et lancer `python -m unittest discover -s tests`.
- Les mises à jour amont sont proposées chaque semaine par PR. Ne pas fusionner automatiquement des changements d'instructions.
- Si une personnalisation du skill est demandée, séparer cette variante du plugin amont avant de la modifier : la synchronisation remplace les fichiers Humanizer.
- Pour une maintenance demandée dans une conversation, mettre à jour ce dépôt et son README, vérifier les chemins du catalogue et publier le commit autorisé.
- L'ajout du catalogue ne suffit pas à installer un plugin : expliquer les étapes adaptées à ChatGPT ou Codex sans promettre l'installation par simple message.
