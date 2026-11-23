# Configuration Codex de Gavri

Donner ce lien à un autre Codex : **https://github.com/gaviash/gavri-plugins/tree/codex**.

> Lis `AGENTS.md`, puis `codex/INSTALL.md`. Reproduis tous les composants de `codex/inventory.json` qui sont disponibles sur cette machine, avec leurs dépendances. Évite les doublons et sauvegarde les réglages existants avant fusion. Termine par un bilan des composants installés, des connexions à autoriser et des éléments bloqués.

## Commencer

```sh
git clone --branch codex --single-branch https://github.com/gaviash/gavri-plugins.git
```

L'accès au dépôt privé doit être autorisé dans Git ou GitHub CLI. Cette branche contient une recette d'installation légère, pas une marketplace et pas les fichiers des plugins. Elle a son propre historique pour éviter de télécharger les anciens packages.

## Ensembles inclus

Inventaire du **18 octobre 2026**, complété avec Security Audit, Excalidraw, Impeccable, Superpowers, Cartoon 3D Short et I Have ADHD : **21 composants**, couvrant les **32 skills personnels** retenus, les plugins supplémentaires et les connexions de compte disponibles.

| Ensemble | Source et méthode |
| --- | --- |
| HyperFrames | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) : les 21 workflows sont listés dans l'inventaire et installés ensemble |
| Humanizer | [blader/humanizer](https://github.com/blader/humanizer) : une seule installation du skill |
| REA | [rea-agents 6.5.0](https://www.npmjs.com/package/rea-agents/v/6.5.0) : setup Codex, MCP et skill associé |
| Ponytail | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) : plugin 5.3.2 et mode `full` |
| Watch / Claude Video | [bradautomates/claude-video](https://github.com/bradautomates/claude-video) : plugin 0.3.2 |
| Apify | [apify/apify-codex-plugin](https://github.com/apify/apify-codex-plugin) : plugin Codex 1.1.0 |
| Security Audit — Cloudflare | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) : skill autonome, source fixée par commit, références et validateurs inclus |
| Find Skills | [vercel-labs/skills](https://github.com/vercel-labs/skills) : skill `find-skills` |
| Excalidraw Diagram Generator | [github/awesome-copilot](https://github.com/github/awesome-copilot/tree/b1a00457c0b8794243883f387e7de71e88800e3e/skills/excalidraw-diagram-generator) : skill complet avec scripts Python, références et modèles |
| Impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable/tree/d34c87e1a00989ae8dbdd7f6b30b70f23319e860/.agents/skills/impeccable) : skill de design d'interfaces 4.8.0, moteur téléchargé au premier lancement et vérifié par SHA-256 |
| Frontend personnel | [Contenu local](codex/local-skills/frontend/SKILL.md), sans source amont connue |
| Cartoon 3D Short | [Branche `claude` de ce dépôt](https://github.com/gaviash/gavri-plugins/tree/claude/plugins/personal-skills/skills/cartoon-3d-short) : skill personnel 1.11.0, source fixée par commit, modèles et scripts inclus |
| I Have ADHD | [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) : skill et hook Codex `SessionStart` pour charger ses règles automatiquement |
| PDF | [openai/skills](https://github.com/openai/skills/tree/main/skills/.curated/pdf) : skill personnel, à ignorer si une copie équivalente est déjà disponible |
| Playwright | [openai/skills](https://github.com/openai/skills/tree/main/skills/.curated/playwright) : skill et ressources CLI |
| Gmail | Annuaire de plugins, identifiant exact et autorisation du compte dans l'inventaire |
| Google Drive | Même méthode ; inclut Docs, Sheets et Slides |
| GitHub | Même méthode ; autoriser les dépôts privés souhaités |
| Mermaid Chart | Même méthode ; identifiant technique conservé pour retrouver le bon plugin |
| Plugin Creator | Même méthode ; dépend de la disponibilité dans l'espace ChatGPT/Codex cible |
| Superpowers | Annuaire de plugins, identifiant exact dans l'inventaire ; amont [obra/superpowers](https://github.com/obra/superpowers), licence MIT |

Les versions sont celles observées. Les sources Git sont fixées à des commits vérifiés ; les versions des trois manifests de plugins correspondent à celles installées. Les empreintes des dossiers de skills sont conservées comme provenance, sans prétendre qu'elles sont des commits Git ni garantir une copie historiquement identique de chaque skill amont.

## Fichiers à lire

- [Guide de restauration](codex/INSTALL.md) : ordre d'installation et vérifications.
- [Inventaire exhaustif](codex/inventory.json) : commandes, sources, versions, sous-skills, dépendances, variables et exclusions.
- [Préférences portables](codex/config.toml) et [réglage Windows](codex/windows.toml).
- Vitesse de défilement de la souris dans la TUI : `tui.mouse_scroll_speed = 4.0`.
- Mode par défaut : **YOLO / Full access**, sans bac à sable ni demande d'approbation.
- [Instructions personnelles](codex/USER_AGENTS.md) à fusionner dans les instructions utilisateur de Codex.

## Rôle des branches

| Branche | Usage |
| --- | --- |
| `codex` | Liste des composants et recette pour un autre Codex |
| [claude](https://github.com/gaviash/gavri-plugins/tree/claude/claude) | Recette propre à Claude Code |
| [chatgpt/selected-integrations-20261018](https://github.com/gaviash/gavri-plugins/tree/chatgpt/selected-integrations-20261018) | Marketplace préparée pour ChatGPT ; nom exact actuellement présent sur GitHub |

Ne pas installer le package `personal-skills` du catalogue ChatGPT en plus des mêmes skills installés depuis leurs sources. Les copies de Humanizer et Watch disponibles dans plusieurs catalogues ne sont pas des composants supplémentaires.

Base44, les composants intégrés, les caches, les secrets et les données de compte restent exclus. Les branchements de compte nécessitent une authentification sur la destination.
