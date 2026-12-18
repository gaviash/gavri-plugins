# Restaurer la config Claude Code

Instructions pour un agent Claude Code qui doit reproduire cette config sur une autre machine. La liste exhaustive est dans [inventory.json](inventory.json). Ce dossier ne contient pas les fichiers des plugins ni des skills, seulement de quoi les réinstaller.

## C'est une checklist

Le dépôt liste les outils que Gavri veut garder ; rien n'est obligatoire sauf la base.

- **Base** (`"tier": "base"` dans l'inventaire) : toujours installée. Plugins superpowers, ponytail, frontend-design, session-band, cc-plugin-you-should-know, handoff et cache-warm ; skills i-have-adhd (avec son hook), find-skills, impeccable, playwright (CLI), improve-codebase-architecture (avec ses dépendances codebase-design, domain-modeling et grilling), create-verification-skill et maintain-verification-skill. Le `settings.json` coupe la carte du code de ponytail (`PONYTAIL_MAP=0`).
- **Options** (`"tier": "optional"`) : avant d'installer, présenter à l'utilisateur la liste des options (plugins, skills, serveurs MCP et `video_setup`), une ligne chacune avec son usage, et n'installer que ce qu'il choisit. Une option absente d'une machine n'est pas une erreur.
- **Retirés** (`removed`) : ne jamais les réinstaller. Cela vaut aussi pour les connecteurs claude.ai qui y figurent.

Dans les étapes ci-dessous, « chaque entrée » veut dire chaque entrée de la base et des options choisies. Les dépendances système ne s'installent que si un élément choisi en a besoin.

## Étapes

1. **Dépendances système** : installer chaque entrée de `system_dependencies` absente de la machine (`winget`, `npm`). Vérifier les SHA-256 indiqués avant d'extraire Ghidra et le JAR JADX.
2. **Réglages** : fusionner [settings.json](settings.json) dans `~/.claude/settings.json`, sans écraser les clés déjà présentes sur la machine cible. Ce fichier déclare les marketplaces (`extraKnownMarketplaces`) et active les plugins (`enabledPlugins`) : n'y garder que les plugins de la base et des options choisies.
3. **Marketplaces et plugins** :
   ```bash
   claude plugin marketplace add <repo>          # pour chaque entrée de marketplaces (sauf claude-plugins-official)
   claude plugin install <id> --scope user       # pour chaque entrée de plugins
   ```
   Les entrées `kind: "mod"` sont des mods Claude Code (panneaux, bandeaux, commandes). `handoff` et `cache-warm` sont faits maison : leurs fichiers sont dans [plugins/handoff](../plugins/handoff) et [plugins/cache-warm](../plugins/cache-warm) sur cette branche, et la marketplace `gavri-plugins` s'ajoute avec la commande `add` de l'inventaire (`#claude` désigne la branche). Le dépôt étant privé, la machine doit déjà avoir un accès git à github.com (`gh auth login` puis `gh auth setup-git`). `session-band` vient de [johnnyvizz/claude-kit](https://github.com/johnnyvizz/claude-kit). Les entrées `builtin: true` sont livrées avec Claude Code : pas de marketplace à ajouter, seulement la commande `install` (activation).
4. **Skills** : suivre la commande `install` de chaque entrée de `skills`. Security Audit de [Cloudflare](https://github.com/cloudflare/security-audit-skill) est fixé au commit indiqué dans l’inventaire ; sauvegarder et comparer toute copie existante avant installation. Conserver toutes ses références, ses validateurs et la licence MIT du même commit. Il ne nécessite ni marketplace, ni hook, ni MCP, ni compte Cloudflare. Node.js suffit pour ses validateurs ; un audit complet nécessite aussi les sous-agents et le bac à sable décrits dans le skill. L’installation ne lance aucun audit. Le skill `playwright` (CLI) vient de la branche `main` de ce dépôt ; ne pas installer le plugin MCP `playwright@claude-plugins-official` ni le skill `frontend`, ni le plugin `skill-creator` (retirés le 2026-12-16, raisons dans `removed` de l'inventaire). `impeccable` (design d'interfaces, [pbakaus/impeccable](https://github.com/pbakaus/impeccable)) télécharge son moteur au premier lancement depuis les releases GitHub du même dépôt et le refuse si son SHA-256 ne correspond pas à `scripts/engine-checksums.txt`. `cartoon-3d-short` (shorts animés three.js + Remotion, d'après [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts)) se copie depuis `plugins/personal-skills/skills/cartoon-3d-short` de cette branche ; installer ensuite ce que liste son `DEPENDENCIES.md` (venv Piper/numpy/scipy, voix Piper, Whisper, FFmpeg). L'exemple complet le plus récent est `templates/whale/` (pauses entre les phrases, flèches animées, sous-titres mot à mot ; son dans `templates/whale_audio/`).
   Sous Linux avec un GPU Intel, suivre aussi la section GPU de [DEPENDENCIES.md](../plugins/personal-skills/skills/cartoon-3d-short/DEPENDENCIES.md), puis copier le template `bridge-stills.mjs` actualisé dans les projets existants. Vérifier le moteur graphique avec la commande du guide : `llvmpipe` indique un rendu sur CPU.
   **Architecture et vérification** : `improve-codebase-architecture` et ses trois dépendances viennent de [mattpocock/skills](https://github.com/mattpocock/skills), fixé au commit de l'inventaire ; copier la `LICENSE` racine du même commit dans chaque dossier. `grill-me` n'est pas installé : ce n'est qu'un renvoi vers `grilling`. `create-verification-skill` et `maintain-verification-skill` (Lauren Tan, pstack de [cursor/plugins](https://github.com/cursor/plugins)) se copient depuis `plugins/personal-skills/skills/` de cette branche : ils y sont déjà adaptés à Claude Code, sans le reste de pstack ni son fichier d'adaptation. Le skill généré par projet va dans `.claude/skills/verify-<app>/` ; pour une appli de bureau qu'il faudrait piloter au clavier ou à l'audio, demander d'abord à l'utilisateur.
   **HyperFrames** : suivre [HYPERFRAMES.md](HYPERFRAMES.md) (version fixée, whisper.cpp, modèle multilingue, sources de sons gratuites et modifications locales des skills à réappliquer après chaque mise à jour du plugin).
   **i-have-adhd** : après son installation, le hook `SessionStart` de [settings.json](settings.json) (fusionné à l'étape 2) le charge dans chaque nouvelle session. Il lit `~/.claude/skills/i-have-adhd/SKILL.md` : le skill doit donc être installé avec `-a claude-code`.
5. **Serveurs MCP** : suivre la commande `install` de chaque entrée de `mcp_servers`. Pour REA, définir d'abord `GHIDRA_INSTALL_DIR` et `REA_JADX_MCP_JAR`. REA reste ensuite coupé par défaut et ne s'active qu'à la demande de l'utilisateur : suivre la note de son entrée. Les connecteurs claude.ai listés dans `removed` sont bloqués par `deniedMcpServers` du `settings.json` fusionné à l'étape 2.
6. **Connexions** : les clés API facultatives de `watch` se règlent à sa première utilisation.
7. **Extension VS Code** : fusionner [vscode-settings.json](vscode-settings.json) dans les réglages utilisateur de VS Code (`%APPDATA%\Code\User\settings.json` sous Windows), sans toucher aux autres clés. Ces réglages ne concernent que l'extension Claude Code ; le reste de la config est partagé avec la CLI.
8. **Facultatif, création de vidéos** : pour produire des vidéos avec la même qualité que le PC d'origine, suivre en plus [decisions-setup-cartoon-short-hyperframes/README.md](decisions-setup-cartoon-short-hyperframes/README.md). Ce sont des instructions supplémentaires : décisions de Gavri, mémoire de Claude, films livrés, projet Remotion et modèles 3D, Python HyperFrames, clé Fish Audio sur le Drive. Inutile sur un PC qui ne fait pas de vidéo.
9. Redémarrer Claude Code, puis vérifier avec `claude plugin list` et `claude mcp list`. Vérifier séparément les skills personnels : `/handoff` et `/warm` doivent être disponibles, ainsi que chaque skill choisi. Si security-audit a été choisi, lancer dans `~/.claude/skills/security-audit` `node --test validate-findings.test.cjs validate-coverage-ledger.test.cjs`.

## Adaptation locale du bandeau au cache partagé

`cache-warm` 0.1.4 publie l'échéance dans `cache-warm.expiresAt` et le résultat horodaté du ping dans `cache-warm.status`. L'adaptation de `session-band` 0.2.0 est conservée dans [patches/session-band-cache-warm.patch](patches/session-band-cache-warm.patch), avec neuf tests dont quatre de rendu sur terminal et VS Code à 40 et 80 colonnes. Elle est appliquée à la copie installée et à la marketplace locale de cette machine ; une mise à jour amont peut la remplacer.

Pour la réappliquer sur une copie propre de la marketplace `claude-kit` correspondant à la version 0.2.0 : `git -C <dossier-claude-kit> apply --check <chemin-absolu-du-patch>`, puis `git -C <dossier-claude-kit> apply <chemin-absolu-du-patch>`. Copier ensuite les fichiers modifiés de `plugins/session-band` dans le dossier installé indiqué par `claude plugin list --json`, lancer `claude plugin test <dossier-installé-session-band>` et redémarrer Claude Code. Si `apply --check` échoue après une mise à jour, examiner les différences avant d'adapter le correctif.

Pour VS Code, utiliser **Developer: Reload Window** après la mise à jour, puis relancer `/warm 3h`. Le bandeau doit afficher `warm 0.1.4`, puis le résultat horodaté et les tokens de cache relus après un ping. Ce résultat est indépendant du compteur natif de l'extension. `/session_data` réaffiche un bandeau fermé avec `×`.

## Règles

- Ne pas appliquer `settings.local.json` ni d'autorisations venant d'une autre machine (la copie de `decisions-setup-cartoon-short-hyperframes/settings.local.example.json` est seulement indicative).
- Ne versionner ni secrets, ni jetons, ni historique.
- Ne JAMAIS ajouter Claude en co-auteur des commits ou des PR : pas de ligne `Co-Authored-By`, `Claude-Session` ni « Generated with Claude Code ». `settings.json` le garantit avec `attribution` vide et `includeCoAuthoredBy: false`.
- Tout outil ajouté à Claude Code s'installe aussi dans Codex (voir la branche `main`), et inversement. Exception : les mods (`kind: "mod"`) reposent sur l'API de mods de Claude Code et n'ont pas d'équivalent Codex.

## Mettre à jour cet inventaire

Quand l'utilisateur retire un outil de sa config, le retirer aussi du dépôt (inventaire, `settings.json`, fichiers copiés, côté Codex compris) et l'ajouter à `removed` avec la date et la raison. Un outil simplement absent d'une machine reste dans le dépôt comme option.

Après un ajout ou un retrait, relire `~/.claude/settings.json`, `~/.claude/plugins/installed_plugins.json`, `~/.claude/skills/` et la clé `mcpServers` de `~/.claude.json`, puis mettre à jour `settings.json` et `inventory.json`.
