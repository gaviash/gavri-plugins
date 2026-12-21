# Maintenance du catalogue

Ce dépôt public est la source de distribution des plugins personnels de Gavri.

- Un plugin par dossier `plugins/<nom>`, déclaré dans `.agents/plugins/marketplace.json`.
- Les bases (`commun`, `code`, `video`) sont dans `config/bases.json`, tenu à la main : l'export ne l'écrit pas. Chaque skill et chaque plugin de l'inventaire figure dans une seule base (`tests/test_bases.py`). Après un ajout ou un retrait, le placer dans sa base, et reporter tout changement de base sur la branche `claude`.
- Conserver les licences et l'origine des contenus tiers. Humanizer vient de `blader/humanizer`.
- Ne pas importer de secrets, de configuration de connexion, d'historique ou de données de sessions Codex. Les fichiers des packages de plugins sont sauvegardés dans `vendor/`, sans dépendances installées ni métadonnées d'installation.
- Pour Humanizer, lancer `python scripts/sync_humanizer.py`, examiner le diff et lancer `python -m unittest discover -s tests`.
- Les mises à jour amont sont proposées chaque semaine par PR. Ne pas fusionner automatiquement des changements d'instructions.
- Si une personnalisation du skill est demandée, séparer cette variante du plugin amont avant de la modifier : la synchronisation remplace les fichiers Humanizer.
- Pour une maintenance demandée dans une conversation, mettre à jour ce dépôt et son README, vérifier les chemins du catalogue et publier le commit autorisé.
- L'ajout du catalogue ne suffit pas à installer un plugin : expliquer les étapes adaptées à ChatGPT ou Codex sans promettre l'installation par simple message.
- La sauvegarde de configuration est dans `config/`, les skills locaux dans `plugins/personal-skills`. Lancer `python scripts/export_config.py` seulement sur la machine dont l'utilisateur veut sauvegarder les réglages ; ne pas remplacer sa sauvegarde par la configuration d'un runner CI.
- L'instantané Windows contient des chemins et autorisations propres à cette machine. Utiliser la version portable pour une migration et ne pas appliquer automatiquement les anciennes autorisations.
- Ne pas dupliquer Humanizer dans personal-skills. Les autres skills gardent leurs ressources et licences ; une suppression de skill doit être répercutée manuellement après vérification du diff.
- Lors d'une modification ultérieure du contenu des skills personnels, incrémenter la version de `plugins/personal-skills/plugin.json` pour permettre aux clients de distinguer les mises à jour.
- `vendor/plugins/` contient les packages supplémentaires conservés. Ne pas activer automatiquement leurs hooks. Le dépôt est public : n'y mettre aucun secret et conserver les licences présentes.
- Tenir `INVENTAIRE.md` à jour lors des ajouts ou retraits. L'export le génère avec `write_inventory` depuis `config/inventory.json` et les fichiers sauvegardés. Si seuls les fichiers du dépôt changent, régénérer cette liste sans réexporter la configuration d'une autre machine.
- Présenter l'inventaire par ensembles installés (HyperFrames, Humanizer, REA, Watch, Ponytail…), avec une ligne par ensemble. Regrouper les sous-skills selon leur source dans le verrou d'installation, les copies locale/plugin et les MCP associés. Garder le détail exhaustif dans `config/inventory.json`.
- Exclure durablement Base44 et les composants fournis avec Codex : skills système, catalogues openai-bundled/openai-primary-runtime et outils OpenAI intégrés. Conserver les connexions ajoutées GitHub et Mermaid Chart. Les filtres d'export s'appliquent aussi aux réglages des plugins, au verrou des skills et aux règles de commandes. Ne pas désinstaller les outils sur la machine de l'utilisateur lors d'une maintenance du dépôt.
