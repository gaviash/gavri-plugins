# Contenu du dépôt

Liste générée à chaque export de la configuration. Les liens pointent vers les fichiers sauvegardés ; leur présence ne signifie pas qu'ils sont tous actifs ou compatibles avec tous les agents.

## Configuration et maintenance

- [config/windows/.agents/.skill-lock.json](config/windows/.agents/.skill-lock.json)
- [config/windows/.codex/AGENTS.md](config/windows/.codex/AGENTS.md)
- [config/windows/.codex/config.toml](config/windows/.codex/config.toml)
- [config/windows/.codex/plugins/data/ponytail-ponytail/.ponytail-active](config/windows/.codex/plugins/data/ponytail-ponytail/.ponytail-active)
- [config/windows/.codex/rules/default.rules](config/windows/.codex/rules/default.rules)
- [config/portable/config.toml](config/portable/config.toml)
- [scripts/export_config.py](scripts/export_config.py)
- [scripts/sync_humanizer.py](scripts/sync_humanizer.py)
- [tests/test_catalog.py](tests/test_catalog.py)
- [tests/test_export.py](tests/test_export.py)
- [.github/workflows/check.yml](.github/workflows/check.yml)
- [.github/workflows/update-humanizer.yml](.github/workflows/update-humanizer.yml)

- [Inventaire technique et sources](config/inventory.json)
- [Guide d'installation et de restauration](README.md)
- [Instructions de maintenance](AGENTS.md)
- [Catalogue des plugins installables](.agents/plugins/marketplace.json)

## Plugins installables du catalogue

- [humanizer](plugins/humanizer/plugin.json)
- [personal-skills](plugins/personal-skills/plugin.json)

## Skills personnels

30 skills, répartis entre les plugins Humanizer et Skills personnels.

| Skill | Fichiers |
| --- | --- |
| base44-cli | [SKILL.md](plugins/personal-skills/skills/base44-cli/SKILL.md) |
| base44-sdk | [SKILL.md](plugins/personal-skills/skills/base44-sdk/SKILL.md) |
| base44-troubleshooter | [SKILL.md](plugins/personal-skills/skills/base44-troubleshooter/SKILL.md) |
| embedded-captions | [SKILL.md](plugins/personal-skills/skills/embedded-captions/SKILL.md) |
| faceless-explainer | [SKILL.md](plugins/personal-skills/skills/faceless-explainer/SKILL.md) |
| figma | [SKILL.md](plugins/personal-skills/skills/figma/SKILL.md) |
| find-skills | [SKILL.md](plugins/personal-skills/skills/find-skills/SKILL.md) |
| frontend | [SKILL.md](plugins/personal-skills/skills/frontend/SKILL.md) |
| general-video | [SKILL.md](plugins/personal-skills/skills/general-video/SKILL.md) |
| humanizer | [SKILL.md](plugins/humanizer/skills/humanizer/SKILL.md) |
| hyperframes | [SKILL.md](plugins/personal-skills/skills/hyperframes/SKILL.md) |
| hyperframes-animation | [SKILL.md](plugins/personal-skills/skills/hyperframes-animation/SKILL.md) |
| hyperframes-audio | [SKILL.md](plugins/personal-skills/skills/hyperframes-audio/SKILL.md) |
| hyperframes-cli | [SKILL.md](plugins/personal-skills/skills/hyperframes-cli/SKILL.md) |
| hyperframes-core | [SKILL.md](plugins/personal-skills/skills/hyperframes-core/SKILL.md) |
| hyperframes-creative | [SKILL.md](plugins/personal-skills/skills/hyperframes-creative/SKILL.md) |
| hyperframes-keyframes | [SKILL.md](plugins/personal-skills/skills/hyperframes-keyframes/SKILL.md) |
| hyperframes-registry | [SKILL.md](plugins/personal-skills/skills/hyperframes-registry/SKILL.md) |
| hyperframes-studio | [SKILL.md](plugins/personal-skills/skills/hyperframes-studio/SKILL.md) |
| media-use | [SKILL.md](plugins/personal-skills/skills/media-use/SKILL.md) |
| motion-graphics | [SKILL.md](plugins/personal-skills/skills/motion-graphics/SKILL.md) |
| music-to-video | [SKILL.md](plugins/personal-skills/skills/music-to-video/SKILL.md) |
| pdf | [SKILL.md](plugins/personal-skills/skills/pdf/SKILL.md) |
| playwright | [SKILL.md](plugins/personal-skills/skills/playwright/SKILL.md) |
| pr-to-video | [SKILL.md](plugins/personal-skills/skills/pr-to-video/SKILL.md) |
| product-launch-video | [SKILL.md](plugins/personal-skills/skills/product-launch-video/SKILL.md) |
| remotion-to-hyperframes | [SKILL.md](plugins/personal-skills/skills/remotion-to-hyperframes/SKILL.md) |
| reverse-engineer-anything | [SKILL.md](plugins/personal-skills/skills/reverse-engineer-anything/SKILL.md) |
| slideshow | [SKILL.md](plugins/personal-skills/skills/slideshow/SKILL.md) |
| talking-head-recut | [SKILL.md](plugins/personal-skills/skills/talking-head-recut/SKILL.md) |

## Skills système sauvegardés

- [imagegen](vendor/system-skills/imagegen/SKILL.md)
- [openai-docs](vendor/system-skills/openai-docs/SKILL.md)
- [review-agent](vendor/system-skills/review-agent/SKILL.md)
- [skill-creator](vendor/system-skills/skill-creator/SKILL.md)
- [skill-installer](vendor/system-skills/skill-installer/SKILL.md)

## Packages des plugins sauvegardés

L'état indiqué est celui connu dans la configuration exportée. « Non précisé » ne signifie pas désactivé.

| Catalogue | Plugin | Versions sauvegardées | État configuré |
| --- | --- | --- | --- |
| apify-plugins | apify | [1.1.0](vendor/plugins/apify-plugins/apify/1.1.0) | Activé |
| claude-video | watch | [0.3.2](vendor/plugins/claude-video/watch/0.3.2) | Activé |
| openai-bundled | browser | [26.1013.40934](vendor/plugins/openai-bundled/browser/26.1013.40934) | Activé |
| openai-bundled | chrome | [26.1013.40934](vendor/plugins/openai-bundled/chrome/26.1013.40934) | Activé |
| openai-bundled | code-review | [26.1013.40934](vendor/plugins/openai-bundled/code-review/26.1013.40934) | Non précisé |
| openai-bundled | codex-app-tools | [0.1.6](vendor/plugins/openai-bundled/codex-app-tools/0.1.6) | Activé |
| openai-bundled | computer-use | [26.1013.40934](vendor/plugins/openai-bundled/computer-use/26.1013.40934) | Activé |
| openai-bundled | unified-computer-use | [26.1013.40934](vendor/plugins/openai-bundled/unified-computer-use/26.1013.40934) | Activé |
| openai-bundled | visualize | [1.0.50](vendor/plugins/openai-bundled/visualize/1.0.50) | Activé |
| openai-curated-remote | app-696609ce0304819185fafa6a660e0f1e | [2.0.0](vendor/plugins/openai-curated-remote/app-696609ce0304819185fafa6a660e0f1e/2.0.0) | Non précisé |
| openai-curated-remote | base44 | [4.0.1](vendor/plugins/openai-curated-remote/base44/4.0.1) | Non précisé |
| openai-curated-remote | github | [0.1.12-5f7cd798dc99](vendor/plugins/openai-curated-remote/github/0.1.12-5f7cd798dc99) | Non précisé |
| openai-curated-remote | openai-templates | [0.1.6](vendor/plugins/openai-curated-remote/openai-templates/0.1.6) | Non précisé |
| openai-curated-remote | pages | [0.1.23](vendor/plugins/openai-curated-remote/pages/0.1.23) | Non précisé |
| openai-curated-remote | plugin-management | [0.1.0](vendor/plugins/openai-curated-remote/plugin-management/0.1.0) | Non précisé |
| openai-curated-remote | sites | [1.0.0](vendor/plugins/openai-curated-remote/sites/1.0.0) | Non précisé |
| openai-curated-remote | work-pets | [0.1.6](vendor/plugins/openai-curated-remote/work-pets/0.1.6) | Non précisé |
| openai-primary-runtime | documents | [26.1017.11052](vendor/plugins/openai-primary-runtime/documents/26.1017.11052) | Activé |
| openai-primary-runtime | pdf | [26.1017.11052](vendor/plugins/openai-primary-runtime/pdf/26.1017.11052) | Activé |
| openai-primary-runtime | presentations | [26.1017.11052](vendor/plugins/openai-primary-runtime/presentations/26.1017.11052) | Activé |
| openai-primary-runtime | spreadsheets | [26.1017.11052](vendor/plugins/openai-primary-runtime/spreadsheets/26.1017.11052) | Activé |
| openai-primary-runtime | template-creator | [26.1017.11052](vendor/plugins/openai-primary-runtime/template-creator/26.1017.11052) | Activé |
| ponytail | ponytail | [5.3.2](vendor/plugins/ponytail/ponytail/5.3.2) | Activé |

## Serveurs MCP déclarés

Les déclarations sont sauvegardées ; les services et connexions ne sont pas inclus.

- `node_repl`
- `rea`

## Exclusions

Identifiants, clés et jetons, fichiers `.env` et `auth.json`, conversations, historiques, mémoires, bases de données et dépendances installées. Les métadonnées d'installation et les dossiers `latest` en double sont exclus.

La tâche hebdomadaire propose les mises à jour Humanizer. Le reste de la sauvegarde et cette liste sont actualisés par `python scripts/export_config.py` ou lors d'une maintenance demandée.
