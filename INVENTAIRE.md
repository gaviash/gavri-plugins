# Mes ensembles sauvegardés

Une ligne par ensemble installé. Les sous-skills d’un même outil et ses copies locale/plugin sont regroupés.

## Bundles ajoutés

| Ensemble | À quoi il sert | Référence |
| --- | --- | --- |
| **HyperFrames** | Création vidéo et animation : promos, vidéos explicatives, sous-titres, musique, Figma et présentations. | [Fichiers](plugins/personal-skills/skills/hyperframes/SKILL.md) |
| **Humanizer** | Réécriture naturelle en conservant le sens et les faits. | [Fichiers](plugins/humanizer/skills/humanizer/SKILL.md) |
| **REA — Reverse Engineer Anything** | Reverse engineering ; skill et déclaration du serveur MCP REA. | [Fichiers](plugins/personal-skills/skills/reverse-engineer-anything/SKILL.md) |
| **Base44** | Développement Base44 : CLI, SDK, dépannage et travail dans le sandbox distant. | [Fichiers](plugins/personal-skills/skills/base44-cli/SKILL.md) |
| **Watch / Claude Video** | Analyse de vidéos à partir des images et de la transcription. | [Fichiers](vendor/plugins/claude-video/watch/0.3.2) |
| **Ponytail** | Développement minimal, revue de code, audit et suivi de la dette. | [Fichiers](vendor/plugins/ponytail/ponytail/5.3.2) |
| **Apify** | Scraping, développement d’Actors et intégration du SDK. | [Fichiers](vendor/plugins/apify-plugins/apify/1.1.0) |

## Autres outils et composants OpenAI

| Ensemble | À quoi il sert | Référence |
| --- | --- | --- |
| **ChatGPT Pages / Space** | Création, modification et organisation des pages et espaces. | [Fichiers](vendor/plugins/openai-curated-remote/pages/0.1.23) |
| **Documents et modèles OpenAI** | Documents Word, feuilles de calcul, présentations et modèles réutilisables. | [Fichiers](vendor/plugins/openai-curated-remote/openai-templates/0.1.6) |
| **Find Skills** | Recherche de skills à installer. | [Fichiers](plugins/personal-skills/skills/find-skills/SKILL.md) |
| **Frontend** | Conventions et bonnes pratiques de développement d’interfaces. | [Fichiers](plugins/personal-skills/skills/frontend/SKILL.md) |
| **GitHub** | Accès aux dépôts, issues et pull requests. | [Fichiers](vendor/plugins/openai-curated-remote/github/0.1.12-5f7cd798dc99) |
| **Mermaid Chart** | Création, validation et affichage de diagrammes Mermaid. | [Fichiers](vendor/plugins/openai-curated-remote/app-696609ce0304819185fafa6a660e0f1e/2.0.0) |
| **Navigation et contrôle de l’ordinateur** | Navigateur, Chrome, contrôle de l’ordinateur et backend Node REPL. | [Fichiers](vendor/plugins/openai-bundled/browser/26.1013.40934) |
| **Outils Codex** | Revue de code, outils de l’application et gestion des plugins. | [Fichiers](vendor/plugins/openai-bundled/code-review/26.1013.40934) |
| **PDF** | Lecture, création, rendu et vérification de PDF ; copies locale et OpenAI regroupées. | [Fichiers](plugins/personal-skills/skills/pdf/SKILL.md) |
| **Playwright** | Automatisation du navigateur depuis le terminal. | [Fichiers](plugins/personal-skills/skills/playwright/SKILL.md) |
| **Sites** | Création et gestion de sites web. | [Fichiers](vendor/plugins/openai-curated-remote/sites/1.0.0) |
| **Skills système OpenAI** | Génération d’images, documentation OpenAI, revue, création et installation de skills. | [Fichiers](vendor/system-skills) |
| **Visualize** | Visualisations et outils interactifs dans la conversation. | [Fichiers](vendor/plugins/openai-bundled/visualize/1.0.50) |
| **Work Pets** | Création et gestion des compagnons animés ChatGPT. | [Fichiers](vendor/plugins/openai-curated-remote/work-pets/0.1.6) |

HyperFrames comprend tous ses workflows vidéo et ses modules techniques. Base44 regroupe CLI, SDK et dépannage. REA regroupe le skill et le MCP. Watch et Ponytail incluent leurs propres sous-skills. Le détail de chaque fichier et les versions restent dans l’[inventaire technique](config/inventory.json).

## Installation depuis ce dépôt

Le catalogue distribue les skills personnels dans deux packages : **Humanizer** et **Gavri — Skills personnels**. Ce sont les packages d’installation ; les ensembles ci-dessus décrivent les outils qu’ils contiennent ou dont les fichiers sont sauvegardés.

Voir le [guide d’installation et de restauration](README.md). Les packages OpenAI archivés ne rétablissent pas les connexions aux services.

## Configuration et maintenance incluses

- [Configuration Windows](config/windows/.codex/config.toml) et [version portable](config/portable/config.toml).
- [Instructions, règles et état Ponytail](config/windows/.codex) ; [sources des skills](config/windows/.agents/.skill-lock.json).
- [Scripts d’export et de mise à jour](scripts), [tests](tests) et [automatisations GitHub](.github/workflows).
- [Consignes de maintenance](AGENTS.md) et [catalogue d’installation](.agents/plugins/marketplace.json).

## Actualisation

Cette liste est régénérée à chaque export. La tâche hebdomadaire propose les mises à jour Humanizer ; les autres ensembles sont sauvegardés lors des exports ou d’une maintenance demandée.

Les identifiants, clés, jetons, conversations, historiques, mémoires et dépendances installées sont exclus. La présence d’un ensemble dans la sauvegarde ne garantit pas son activation ni sa compatibilité avec tous les agents.
