# Mes ensembles sauvegardés

Une ligne par ensemble installé. Les sous-skills d’un même outil et ses copies locale/plugin sont regroupés.

## Bundles ajoutés

| Ensemble | À quoi il sert | Référence |
| --- | --- | --- |
| **HyperFrames** | Création vidéo et animation : promos, vidéos explicatives, sous-titres, musique, Figma et présentations. | [Fichiers](plugins/personal-skills/skills/hyperframes/SKILL.md) |
| **Humanizer** | Réécriture naturelle en conservant le sens et les faits. | [Fichiers](plugins/humanizer/skills/humanizer/SKILL.md) |
| **REA — Reverse Engineer Anything** | Reverse engineering ; skill et déclaration du serveur MCP REA. | [Fichiers](plugins/personal-skills/skills/reverse-engineer-anything/SKILL.md) |
| **Watch / Claude Video** | Analyse de vidéos à partir des images et de la transcription. | [Fichiers](vendor/plugins/claude-video/watch/0.3.2) |
| **Ponytail** | Développement minimal, revue de code, audit et suivi de la dette. | [Fichiers](vendor/plugins/ponytail/ponytail/5.3.2) |

## Autres outils

| Ensemble | À quoi il sert | Référence |
| --- | --- | --- |
| **Instagram Reels** (option vidéo, veille) | CLI `reels` et son skill, faits maison : recherche de Reels publics par mot-clé ou hashtag (vues, mots-clés associés), tendances, détails et audio, likes, commentaires et date via `--enrich ytdlp`, téléchargement MP4 via yt-dlp. Sans compte, cookie ni proxy. Sorties compactes (~30 fois moins de tokens). Code 5 = Instagram refuse, arrêter. | [Dépôt](https://github.com/gaviash/instagram-reels-cli) · [guide](https://github.com/gaviash/instagram-reels-cli/blob/main/docs/GUIDE.md) |
| **Blender Agent Studio** (option vidéo, objets) | Skill Blender sans fenêtre d’ifbars, choisi pour modéliser un objet seul : contrat, pièces tournées (`lathe_mesh.py`), preuves en 6 vues, contrôle technique, textures Poly Haven. 2e au benchmark des objets (7,3/10), deux fois moins cher que kiln. Routeur `blender-agent-studio` (chargé par Claude si besoin), 12 spécialistes lus par chemin. | [Source](https://github.com/ifbars/blender-agent-studio) · [installeur](scripts/install_ifbars_blender_skills.py) |
| **Scenario Blender Skills** (option vidéo) | 15 skills Blender sans fenêtre de Scenario : protocole d’expert (blockout → détail, mesurer, corriger), hard-surface, matières, UV, lumière. 1er au benchmark du chalet. Point d’entrée `scenario-blender-expert` (chargé par Claude si besoin), spécialistes manuels. | [Source](https://github.com/scenario-labs/skills/tree/main/skills/dcc/blender) · [installeur](scripts/install_scenario_blender_skills.py) |
| **Blender Agent Skills** (option) | 28 skills Blender sans fenêtre d’EL4CTEO : export glTF vérifié, LOD, retopo/UV, baking, rig, contrôle qualité. Point d’entrée `blender-core` (chargé par Claude si besoin), spécialistes manuels. | [Source](https://github.com/EL4CTEO/blender-skills) · [installeur](scripts/install_blender_agent_skills.py) |
| **Find Skills** | Recherche de skills à installer. | [Fichiers](plugins/personal-skills/skills/find-skills/SKILL.md) |
| **GitHub** | Accès aux dépôts, issues et pull requests. | [Fichiers](vendor/plugins/openai-curated-remote/github/0.1.12-5f7cd798dc99) |
| **Mermaid Chart** | Création, validation et affichage de diagrammes Mermaid. | [Fichiers](vendor/plugins/openai-curated-remote/app-696609ce0304819185fafa6a660e0f1e/2.0.0) |
| **PDF** | Lecture, création, rendu et vérification de PDF. | [Fichiers](plugins/personal-skills/skills/pdf/SKILL.md) |
| **Playwright** | Automatisation du navigateur depuis le terminal. | [Fichiers](plugins/personal-skills/skills/playwright/SKILL.md) |
| **reverse-any-video** | Skill personnel sauvegardé. | [Fichiers](plugins/personal-skills/skills/reverse-any-video/SKILL.md) |
| **style-sampling** | Skill personnel sauvegardé. | [Fichiers](plugins/personal-skills/skills/style-sampling/SKILL.md) |
| **vitrine-premium** | Site vitrine ou landing premium très animé, de la V1 à la livraison. Manuel : `/vitrine-premium`. | [Fichiers](plugins/personal-skills/skills/vitrine-premium/SKILL.md) |

HyperFrames comprend tous ses workflows vidéo et ses modules techniques. REA regroupe le skill et le MCP. Watch et Ponytail incluent leurs propres sous-skills. Le détail de chaque fichier et les versions restent dans l’[inventaire technique](config/inventory.json).

## Installation depuis ce dépôt

Le catalogue distribue les skills personnels dans deux packages : **Humanizer** et **Gavri — Skills personnels**. Ce sont les packages d’installation ; les ensembles ci-dessus décrivent les outils qu’ils contiennent ou dont les fichiers sont sauvegardés.

Voir le [guide d’installation et de restauration](README.md). Les connexions aux services ne sont pas sauvegardées.

## Configuration et maintenance incluses

- [Configuration Windows](config/windows/.codex/config.toml) et [version portable](config/portable/config.toml).
- [Instructions, règles et état Ponytail](config/windows/.codex) ; [sources des skills](config/windows/.agents/.skill-lock.json).
- [Scripts d’export et de mise à jour](scripts), [tests](tests) et [automatisations GitHub](.github/workflows).
- [Consignes de maintenance](AGENTS.md) et [catalogue d’installation](.agents/plugins/marketplace.json).

## Actualisation

Cette liste est régénérée à chaque export. La tâche hebdomadaire propose les mises à jour Humanizer ; les autres ensembles sont sauvegardés lors des exports ou d’une maintenance demandée.

Les identifiants, clés, jetons, conversations, historiques, mémoires et dépendances installées sont exclus. La présence d’un ensemble dans la sauvegarde ne garantit pas son activation ni sa compatibilité avec tous les agents.
