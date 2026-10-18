# Intégration ChatGPT — sélection du 18 octobre 2026

## État

Cette branche prépare le catalogue **sans activer de plugin sur le compte ChatGPT**. Le marketplace expose cinq packages, avec fichiers réutilisés et aucune copie des skills déjà sauvegardés.

| Package du catalogue | Éléments sélectionnés | Source existante | Dépendances et limites |
| --- | --- | --- | --- |
| `humanizer` | Humanizer | `plugins/humanizer` | Instructions textuelles, aucune dépendance d'exécution |
| `personal-skills` | Frontend, Find Skills, Playwright, REA, HyperFrames et ses sous-skills | `plugins/personal-skills` | Package **complet** : importe les 26 skills, et pas seulement la sélection |
| `ponytail` | Ponytail et ses six skills | `vendor/plugins/ponytail/ponytail/5.3.2` | Node.js pour les hooks ; fonctionnalités de hooks non garanties dans ChatGPT Web |
| `apify` | Apify et cinq skills | `vendor/plugins/apify-plugins/apify/1.1.0` | Authentification Apify ; MCP distant `https://mcp.apify.com/?client=codex+plugin` destiné au client Codex ; CLI pour les workflows locaux |
| `watch` | Watch / Claude Video | `vendor/plugins/claude-video/watch/0.3.2` | Python 3.10+, et pour le moteur local ffmpeg et yt-dlp ; WhisperX/Gemini/cloud facultatifs |

### Dépendances particulières

- **Playwright** : `playwright-cli` via Node / npx et un navigateur réellement pilotable. Les instructions seules n'ajoutent pas un navigateur à ChatGPT Web.
- **REA** : serveur MCP `rea-agents` compatible avec le client, package cité `rea-agents@6.5.0`; Java / JADX / Ghidra / autres moteurs selon les cibles. Le skill ne les installe pas.
- **HyperFrames** : Node/npm, CLI HyperFrames, ressources et modules de rendu. Les 21 skills apparentés sont déjà inclus dans `personal-skills` et ne doivent pas être copiés dans une deuxième extension.
- **Watch** : mode de transcription locale ou cloud à configurer explicitement ; aucun token ni clé API n'est sauvegardé ici.
- **Ponytail** : ne jamais activer de hooks supplémentaires sans revue et approbation ; un import ChatGPT peut n'importer que les instructions.
- **Apify** : les coûts d'exécution des Actors dépendent du compte Apify ; le package seul n'octroie ni compte ni quotas.

### Installation sur ChatGPT administré

1. Ouvrir **Admin → Plugins → Add → Import marketplace**, avec les droits administrateur requis.
2. Importer `https://github.com/gaviash/gavri-plugins` (branche `main` **après fusion de cette PR** ; sinon `chatgpt/selected-integrations-20261018` si le sélecteur de branche est disponible).
3. Autoriser l'accès au dépôt privé GitHub.
4. Dans le marketplace **Gavri Plugins**, sélectionner `Humanizer`, `Gavri — Skills personnels`, `Ponytail`, `Apify`, `Watch`.
5. Vérifier chaque plugin et approuver les permissions. **L'import du marketplace ne vaut pas installation ni connexion.** Certains packages locaux vendorisés peuvent être refusés ou perdre leurs capacités de hooks/MCP selon l'hôte : ne pas supposer qu'ils sont exécutables tant que l'import n'a pas été testé.
6. Relancer une conversation et contrôler l'apparition des nouveaux skills. Tester un exemple inoffensif avec chacun avant toute tâche comportant des accès réseau ou des modifications.

### Installation sur Codex CLI / Desktop

```sh
codex plugin marketplace add https://github.com/gaviash/gavri-plugins.git --ref main
codex plugin marketplace upgrade gavri-plugins
```

Utiliser la branche de cette PR ou attendre sa fusion sur `main`. Installer ensuite les cinq packages depuis le catalogue par l'interface de plugins Codex. Pour Ponytail, revoir les hooks dans `/hooks` avant de les autoriser. Redémarrer Codex si nécessaire.

### Absence de doublons

- Ne pas installer séparément les skills `frontend`, `find-skills`, `playwright`, `reverse-engineer-anything` et les 21 workflows HyperFrames si `personal-skills` est actif.
- `PDF` existe déjà nativement dans ChatGPT : ne pas installer le skill PDF sauvegardé pour ce seul besoin.
- `GitHub` et `Mermaid Chart` disposent déjà de connecteurs ChatGPT ; ne pas réinstaller les copies vendorisées.
- La sélection exacte de six sous-ensembles du package `personal-skills` exigerait de créer un package filtré dédié. Cette PR **ne remplace pas** le package existant et ne supprime aucun skill.

### Vérification

Contrôler le catalogue après synchronisation et confirmer :
- 5 entrées uniques : humanizer, personal-skills, ponytail, apify, watch.
- Les répertoires cibles sont présents.
- Les manifests `plugin.json` et `.codex-plugin/plugin.json` existants restent inchangés.
- Les hooks et MCP ne sont pas lancés automatiquement par cette modification.
- La connexion Apify et les éventuelles clés restent à configurer côté utilisateur.

**Aucune clé, fichier d'authentification, configuration locale ni autorisation système n'est modifié ici.**
