# Gavri Plugins

Catalogue privé de plugins réutilisables dans ChatGPT et Codex.

**[Voir les ensembles inclus](INVENTAIRE.md)** : HyperFrames, Humanizer, REA, Watch et les autres outils ajoutés, regroupés sans doublons. Les fichiers et versions sont détaillés dans l'[inventaire technique](config/inventory.json). La liste est actualisée à chaque export.

## Catalogue

| Plugin | Usage | Source |
| --- | --- | --- |
| [Humanizer](plugins/humanizer/skills/humanizer/SKILL.md) | Réécrire un texte naturellement en conservant son sens et ses faits | [blader/humanizer](https://github.com/blader/humanizer), licence MIT |
| [Skills personnels](plugins/personal-skills/skills) | PDF, Playwright, vérification (pstack), vidéo, HyperFrames et reverse engineering | Copie des 30 autres skills personnels conservés, avec leurs ressources locales |

## Installer par base

Le setup se découpe en **bases**, décrites dans [config/bases.json](config/bases.json). Demander par exemple à Codex « installe la base code » ou « synchronise-toi avec la base montage vidéo » : il installe le socle commun et le cœur de la base choisie, puis propose ses options une par une. On peut choisir plusieurs bases.

1. Installer les skills **comme dossiers** : pour chaque skill retenu, copier son `path` vers `~/<restore_to>` (voir [config/inventory.json](config/inventory.json)). Ne pas installer le plugin « Gavri — Skills personnels » : il contient toutes les bases à la fois. Humanizer s'installe comme plugin s'il est choisi.
2. Installer les plugins retenus depuis leur catalogue, puis les activer.
3. Dans `config/portable/config.toml`, ne reprendre que les plugins des bases choisies, les catalogues (marketplaces) de ces plugins, et le MCP REA seulement avec l'option reverse-engineer-anything : la copie entière réactiverait Watch et REA.
4. Ne jamais installer les entrées de `removed` : Apify et frontend, supprimés partout le 20 décembre 2026, et Figma, désactivé dans Codex le même jour.

| Base | Pour quoi | Cœur | Options |
| --- | --- | --- | --- |
| **commun** | Installé avec n'importe quelle base | find-skills, Humanizer | PDF, Mermaid Chart |
| **code** | Développement logiciel | playwright, statechart, correct, show-me-your-work ; plugins Ponytail et GitHub | reverse-engineer-anything |
| **video** (montage vidéo) | Création et montage de vidéos | HyperFrames et ses workflows (22 skills, dont reverse-any-video et style-sampling) ; plugin Watch | aucune pour l'instant |

`statechart`, `correct` et `show-me-your-work` viennent de [pstack](https://github.com/cursor/plugins/tree/main/pstack) (Lauren Tan, MIT), modifiés et figés : ne pas les mettre à jour depuis pstack. `show-me-your-work` est manuel (`$show-me-your-work`) : tapé avant un gros plan, il démarre un journal de décisions ; tapé après, il produit `report/deck.html`, un diaporama de ce qui a été fait. `statechart` trouve TLC par la variable d'environnement `TLA2TOOLS`, qui pointe vers `tla2tools.jar` 1.7.4 (SHA-256 `936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88`), avec un JDK ; sans elle, son premier lancement installe TLC et Java avec `mise` (accès réseau).

Pour ajouter une base, suivre `how_to_add` dans [config/bases.json](config/bases.json). La branche `claude` porte les mêmes bases pour Claude Code.

## Installer depuis ce lien

Lien du catalogue : **https://github.com/gaviash/gavri-plugins**

### ChatGPT avec un espace administré

1. Ouvrir **Admin → Plugins → Add → Import marketplace** avec un compte administrateur.
2. Entrer `https://github.com/gaviash/gavri-plugins` comme Source.
3. Laisser Path vide et choisir la branche `main` pour recevoir les mises à jour.
4. Autoriser l'accès GitHub au dépôt privé, puis importer et installer Humanizer.
5. Dans une nouvelle conversation, sélectionner Humanizer avec `@`, puis donner le texte.

L'import GitHub vérifie quotidiennement les commits du catalogue. Les mises à jour amont proposées par PR doivent d'abord être fusionnées ici. L'import peut aussi être déclenché avec **Sync now**.

### Codex / ChatGPT de bureau avec accès local

Sur une machine authentifiée à GitHub et disposant de Codex :

```sh
codex plugin marketplace add https://github.com/gaviash/gavri-plugins.git --ref main
```

Ouvrir ensuite le répertoire des plugins dans l'application, choisir **Gavri Plugins** et installer **Humanizer**. Dans Codex, sélectionner le skill avec `$`. Pour rafraîchir le catalogue :

```sh
codex plugin marketplace upgrade gavri-plugins
```

### Message à donner à ChatGPT ou Codex

> Voici mon catalogue privé : https://github.com/gaviash/gavri-plugins. Lis son README avec mon accès GitHub et aide-moi à installer Humanizer dans cet environnement. Si tu as accès à un terminal local avec Codex, ajoute ce catalogue puis indique l'étape d'installation restante. Ne confonds pas la lecture du skill pour cette conversation avec une installation persistante.

Coller le lien dans une conversation ne garantit pas une installation. Le dépôt privé doit être autorisé dans la connexion GitHub et l'environnement doit permettre l'import ou l'installation. Sans menu Admin ni client local compatible, utiliser le skill dans la conversation si les fichiers sont accessibles, ou passer par un environnement compatible.

## Mises à jour

- Chaque lundi, GitHub Actions compare Humanizer à sa source et ouvre ou actualise une PR si nécessaire. La fusion reste manuelle pour examiner les nouvelles instructions.
- Le bouton **Run workflow** permet de demander une vérification immédiate.
- Le contrôle copie uniquement `SKILL.md`, `agents/openai.yaml` et `LICENSE` ; il n'exécute aucun script téléchargé.
- Pour un autre plugin, demander à Codex de l'ajouter dans ce dépôt. Vérifier sa licence et ajouter son entrée au catalogue.
- Les PR sont vérifiées par les tests du dépôt. GitHub peut suspendre les tâches planifiées selon les règles de la plateforme ; consulter l'onglet Actions en cas d'absence de mise à jour.

Une archive `humanizer.zip` est créée comme artefact du workflow de vérification après chaque push sur `main`. Elle contient le manifeste à la racine et les ressources du plugin, pour les interfaces compatibles avec l'import ZIP.

## Documentation officielle

- [Format des plugins et catalogues](https://developers.openai.com/plugins/build/plugins)
- [Import et synchronisation GitHub dans ChatGPT](https://learn.chatgpt.com/docs/enterprise/plugin-management)

## Sauvegarde de la configuration personnelle

Export du 18 octobre 2026 : **27 skills personnels** et **4 plugins supplémentaires sauvegardés** : Watch, Ponytail, GitHub et Mermaid Chart (Apify supprimé le 20 décembre 2026). Humanizer est dans son plugin dédié ; les 26 autres skills sont dans **Gavri — Skills personnels**. Les composants intégrés à Codex et Base44 sont exclus du dépôt et des prochains exports.

| Chemin | Contenu |
| --- | --- |
| `config/windows/.codex/config.toml` | Configuration Windows filtrée : préférences, projets approuvés, catalogues et plugins supplémentaires, services personnalisés et validations de hooks |
| `config/portable/config.toml` | Préférences et plugins, sans notification locale, chemins des projets, MCP généré, catalogues intégrés locaux ni validations de hooks |
| `config/windows/.codex/AGENTS.md` | Instructions personnelles, actuellement vides |
| `config/windows/.codex/rules/` | Règles de commandes de la machine source |
| `config/windows/.agents/.skill-lock.json` | Origine et état d'installation des skills tiers |
| `config/windows/.codex/plugins/data/` | État du mode Ponytail |
| `config/inventory.json` | Plugins, versions, catalogues et correspondance entre chaque skill et son emplacement d'origine |
| `vendor/plugins/` | Fichiers des 5 plugins supplémentaires conservés, classés par catalogue, nom et version |

Les connexions, clés API, jetons, `auth.json`, fichiers `.env`, conversations, mémoires et bases de données ne sont pas inclus. Les dépendances installées (`node_modules`, environnements Python), les doublons `latest` et les métadonnées d'installation ne sont pas copiés. Les fichiers et licences des packages sont conservés tels que présents sur la machine. Ce dépôt doit rester privé.

### Restaurer sur une autre installation

Pour installer une base, suivre plutôt [Installer par base](#installer-par-base). La restauration complète ci-dessous reprend toute la configuration de la machine source ; elle aussi exclut les entrées `removed` de [config/bases.json](config/bases.json) (Apify, frontend, Figma).

1. Cloner ce dépôt privé avec un accès GitHub autorisé.
2. Sauvegarder le dossier `.codex` existant avant de remplacer des fichiers.
3. Fusionner les préférences de `config/portable/config.toml` dans `~/.codex/config.toml`. Conserver les chemins locaux et les réglages de la nouvelle installation. L'instantané Windows sert de référence pour la machine source ; ses chemins de runtimes et de projets ne se transportent pas tels quels.
4. Ajouter ce catalogue, puis installer **Humanizer** et **Gavri — Skills personnels**. Si les skills sont installés comme plugins, ne pas les copier aussi dans les dossiers personnels : ils apparaîtraient en double.
5. Pour restaurer les skills comme dossiers au lieu de plugins, utiliser les chemins `path` et `restore_to` de `config/inventory.json`, relatifs respectivement au dépôt et au dossier utilisateur. Restaurer aussi le verrou `.agents/.skill-lock.json` seulement avec les dossiers correspondants.
6. Réinstaller les plugins supplémentaires à partir des catalogues ou de l'annuaire, puis les activer. Leurs packages sauvegardés sont dans `vendor/plugins/<catalogue>/<plugin>/<version>`. Les connexions GitHub et Mermaid Chart doivent être réautorisées sur le compte de destination.
7. Reconnecter les services. Examiner les règles, les projets approuvés et les hooks avant de réutiliser leurs autorisations sur une autre machine.

### Actualiser la sauvegarde

Sur la machine dont on veut exporter la configuration, depuis la racine du dépôt :

```sh
python scripts/export_config.py
python -m unittest discover -s tests -v
git diff
git add config plugins/personal-skills vendor INVENTAIRE.md
git commit -m "Actualise ma configuration personnelle"
git push
```

L'export ne s'exécute pas en arrière-plan et ne lit pas les identifiants. Il refuse les champs sensibles non vides du fichier TOML et certains formats de clés connus dans les fichiers copiés. Examiner le diff avant publication reste nécessaire. Il actualise et ajoute les fichiers ; un skill retiré de la machine doit aussi être retiré manuellement du dépôt.

La tâche hebdomadaire met à jour Humanizer uniquement. Les autres skills, les packages des plugins et les réglages personnels sont actualisés par cet export ou sur demande dans Codex.
