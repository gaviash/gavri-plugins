# Gavri Plugins : branche `claude`

> **Agent Claude Code : pour restaurer la config, suis [claude/INSTALL.md](claude/INSTALL.md).**

Cette branche contient la config Claude Code de Gavri, organisée en **bases**. La liste complète des composants, avec leurs versions et leurs commandes, est dans [claude/inventory.json](claude/inventory.json). La description de chaque outil est dans [INVENTAIRE.md](INVENTAIRE.md).

La branche `main` (catalogue ChatGPT et Codex : Humanizer, skills personnels, sauvegarde de config Codex) a son propre README. Tout outil ajouté ici s'ajoute aussi côté Codex, sauf les mods.

## Bases

On choisit une ou plusieurs bases. Le socle `commun` s'installe toujours. Le cœur d'une base s'installe avec elle, et ses options sont proposées une par une.

| Base | Pour quoi | Cœur | Options |
| --- | --- | --- | --- |
| **commun** | Toute machine | Humanizer ; mods session-band, cc-plugin-you-should-know, handoff (`/handoff`), cache-warm (`/warm`) ; i-have-adhd (avec son hook) ; find-skills ; réglages de l'extension VS Code (si VS Code est installé) | excalidraw-diagram-generator |
| **code** | Développement logiciel | Superpowers, Ponytail (avec la règle valeur/coût), frontend-design, impeccable, playwright (CLI) ; architecture : improve-codebase-architecture (avec codebase-design, domain-modeling et grilling) ; pstack : create-verification-skill, maintain-verification-skill, statechart, correct, show-me-your-work | security-audit ; reverse-engineer-anything avec le MCP REA ; vitrine-premium |
| **video** | Création et montage vidéo | **HyperFrames** (plugin, CLI, whisper.cpp multilingue, sources de sons, guides studio-films et spots-1600) ; **Watch** (regarder une vidéo : images et transcription) | cartoon-3d-short ; instagram-reels ; Blender : ifbars-blender-agent-studio (objets), scenario-blender-skills (scènes), blender-agent-skills (export) ; `video_setup` (décisions vidéo de Gavri) |

## Contenu de la branche

| Chemin | Contenu |
| --- | --- |
| [claude/INSTALL.md](claude/INSTALL.md) | Guide de restauration, étape par étape |
| [claude/inventory.json](claude/inventory.json) | Bases, plugins, skills, MCP, dépendances système, éléments retirés (`removed`) |
| [claude/settings.json](claude/settings.json) · [vscode-settings.json](claude/vscode-settings.json) | Réglages à fusionner (`~/.claude/settings.json`, extension VS Code) |
| [claude/HYPERFRAMES.md](claude/HYPERFRAMES.md) | Installation de HyperFrames, whisper.cpp, sons gratuits, modifications locales à réappliquer |
| [claude/references/](claude/references) | Guides vidéo lus par le skill HyperFrames : [studio-films](claude/references/studio-films/README.md) (tout film), [spots-1600](claude/references/spots-1600/README.md) (spots pub) |
| [claude/patches/](claude/patches) | Modifications locales : règle valeur/coût de Ponytail, bandeau session-band, domain-modeling manuel |
| [claude/decisions-setup-cartoon-short-hyperframes/](claude/decisions-setup-cartoon-short-hyperframes/README.md) | Option `video_setup` : décisions, mémoire, films, projet Remotion |
| [plugins/handoff](plugins/handoff/README.md) · [plugins/cache-warm](plugins/cache-warm/README.md) | Mods faits maison, marketplace [.claude-plugin/marketplace.json](.claude-plugin/marketplace.json) |
| [plugins/personal-skills/skills](plugins/personal-skills/skills) | Skills copiés à l'installation (cartoon-3d-short, vitrine-premium, playwright, les cinq skills pstack) et copies pour Codex (skills HyperFrames, pdf, reverse-engineer-anything, find-skills) |
| `scripts/install_*_blender_skills.py` | Installeurs des trois options Blender |
| [tests/](tests) | `python -m unittest discover -s tests` et `node --test tests/bridge-stills.test.mjs` |
| `plugins/humanizer`, `.agents/`, `config/`, `vendor/`, `scripts/export_config.py`, `scripts/sync_humanizer.py`, `.github/` | Côté Codex (branche `main`) : ne pas utiliser pour Claude Code |

## Règles

- Les skills faits maison sont **manuels** (`disable-model-invocation: true`) : seul `/<nom>` les lance. `security-audit` et `reverse-engineer-anything` le sont aussi.
- Un outil retiré par l'utilisateur est supprimé du dépôt et ajouté à `removed` ; un outil seulement absent d'une machine reste une option.
- Jamais de co-auteur Claude dans les commits ni dans les PR.
- La maintenance de cette branche est décrite dans [AGENTS.md](AGENTS.md).
