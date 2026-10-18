# Restaurer la config Claude Code

Instructions pour un agent Claude Code qui doit reproduire cette config sur une autre machine. La liste exhaustive est dans [inventory.json](inventory.json). Ce dossier ne contient pas les fichiers des plugins ni des skills, seulement de quoi les réinstaller.

## Étapes

1. **Dépendances système** : installer chaque entrée de `system_dependencies` absente de la machine (`winget`, `npm`). Vérifier les SHA-256 indiqués avant d'extraire Ghidra et le JAR JADX.
2. **Réglages** : fusionner [settings.json](settings.json) dans `~/.claude/settings.json`, sans écraser les clés déjà présentes sur la machine cible. Ce fichier déclare les marketplaces (`extraKnownMarketplaces`) et active les plugins (`enabledPlugins`).
3. **Marketplaces et plugins** :
   ```bash
   claude plugin marketplace add <repo>          # pour chaque entrée de marketplaces (sauf claude-plugins-official)
   claude plugin install <id> --scope user       # pour chaque entrée de plugins
   ```
4. **Skills** : suivre la commande `install` de chaque entrée de `skills`. Les skills `playwright` et `frontend` viennent de la branche `main` de ce dépôt.
5. **Serveurs MCP** : suivre la commande `install` de chaque entrée de `mcp_servers`. Pour REA, définir d'abord `GHIDRA_INSTALL_DIR` et `REA_JADX_MCP_JAR`.
6. **Connexions** (à faire par l'utilisateur) : `/mcp` → `plugin:apify:apify` → Authenticate, puis `apify login`. Les clés API facultatives de `watch` se règlent à sa première utilisation.
7. **Extension VS Code** : fusionner [vscode-settings.json](vscode-settings.json) dans les réglages utilisateur de VS Code (`%APPDATA%\Code\User\settings.json` sous Windows), sans toucher aux autres clés. Ces réglages ne concernent que l'extension Claude Code ; le reste de la config est partagé avec la CLI.
8. Redémarrer Claude Code, puis vérifier avec `claude plugin list` et `claude mcp list`.

## Règles

- Ne pas appliquer `settings.local.json` ni d'autorisations venant d'une autre machine.
- Ne versionner ni secrets, ni jetons, ni historique.
- Ne JAMAIS ajouter Claude en co-auteur des commits ou des PR : pas de ligne `Co-Authored-By`, `Claude-Session` ni « Generated with Claude Code ». `settings.json` le garantit avec `attribution` vide et `includeCoAuthoredBy: false`.
- Tout outil ajouté à Claude Code s'installe aussi dans Codex (voir la branche `main`), et inversement.

## Mettre à jour cet inventaire

Après un ajout ou un retrait, relire `~/.claude/settings.json`, `~/.claude/plugins/installed_plugins.json`, `~/.claude/skills/` et la clé `mcpServers` de `~/.claude.json`, puis mettre à jour `settings.json` et `inventory.json`.
