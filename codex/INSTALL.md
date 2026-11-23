# Restaurer cette configuration dans Codex

Lire [inventory.json](inventory.json) comme source exhaustive. Ce guide explique comment appliquer les entrées ; il ne remplace pas leurs listes de sous-skills ou de dépendances.

## 1. Examiner la destination

- Vérifier Git, Python, Node/npm/npx et Codex. La source utilise `codex-cli 0.163.0` ; contrôler `codex plugin add --help` et `codex plugin marketplace add --help` avant d'utiliser les commandes proposées.
- Cloner la branche `codex` du dépôt privé. Utiliser une authentification Git existante, ou `gh auth login` puis la configuration Git appropriée. Ne jamais inscrire le jeton dans une URL ou un fichier de ce dépôt.
- Lire les réglages et installations présents : `~/.codex/config.toml`, `codex plugin list --json`, `codex mcp list`, `~/.agents/skills` et le dossier de skills du `CODEX_HOME` de la destination.
- Faire une sauvegarde locale des fichiers qui seront fusionnés ou remplacés. Vérifier aussi les skills fournis par les plugins : un nom déjà présent peut être une copie équivalente et ne nécessite pas une nouvelle installation.

Les composants intégrés à Codex et Base44 sont exclus volontairement. Ne pas les réinstaller pour satisfaire cette liste. La configuration Claude comporte aussi des composants propres à Claude ; son inventaire n'est pas une liste de plugins Codex.

## 2. Fusionner les préférences

Fusionner les clés de [config.toml](config.toml) dans la configuration utilisateur, sans supprimer les autres tables. Sous Windows uniquement, examiner puis fusionner [windows.toml](windows.toml) si la politique de la destination le permet. Ne pas modifier une politique administrée. Si le modèle ou une option n'est pas disponible, signaler la différence et conserver une valeur compatible existante plutôt que d'en inventer une.

Dans `[tui]`, conserver `mouse_scroll_speed = 4.0` pour la vitesse de défilement de la souris.

Le mode par défaut demandé par Gavri est **YOLO / Full access** : `sandbox_mode = "danger-full-access"` et `approval_policy = "never"`. Il donne accès aux fichiers et au réseau sans bac à sable ni demande d'approbation. Redémarrer Codex ou ouvrir une nouvelle session pour charger ces valeurs ; un profil, une configuration de projet ou une option de lancement peut les remplacer.

Fusionner [USER_AGENTS.md](USER_AGENTS.md) dans le `AGENTS.md` utilisateur existant. Le fichier personnel de la source est vide ; ces préférences portables reprennent le français, Ponytail full et l'absence d'attribution automatique observée dans la configuration Claude.

Les chemins de projets approuvés, préférences d'éditeur par dossier, règles d'autorisation de commandes, validations de hooks, pipes navigateur et notifications du runtime sont propres à la machine et ne doivent pas être copiés. Leurs catégories sont explicitement recensées dans `machine_specific_state_not_restored`.

## 3. Préparer les dépendances nécessaires

Pour chaque composant, résoudre ses `requires` dans `system_dependencies`. Installer seulement les dépendances manquantes et choisir les recettes adaptées au système. Les recettes Windows de l'inventaire sont des indications ; certaines demandent une sélection de package ou un téléchargement vérifié, pas une exécution littérale.

- Watch : suivre les instructions du plugin pour les bibliothèques Python et le moteur local. Node, Python, ffmpeg, yt-dlp et Deno sont recensés ; les backends cloud et leurs clés restent facultatifs.
- HyperFrames : le skill précise le CLI et les outils de rendu nécessaires. Ne pas lancer un rendu ou créer un projet pour une simple restauration.
- PDF : installer les bibliothèques dans un environnement Python adapté et vérifier `pdftoppm` si le rendu local est nécessaire.
- Playwright : le wrapper utilise Bash et npx ; sous Windows, rendre Git Bash disponible ou suivre une commande native équivalente. Installer un navigateur compatible et le CLI selon les instructions du skill.
- REA : Java, Ghidra et JADX sont les providers observés sur la source. Vérifier les checksums indiqués, les sources officielles et les chemins locaux avant de les déclarer. Ils ne sont pas tous nécessaires à chaque analyse. Aucun téléchargement Hopper n'est demandé.

## 4. Installer les plugins Git

Pour chaque composant `kind: plugin`, exécuter ses commandes `install` seulement s'il manque. Elles ajoutent la source Git au commit vérifié puis le plugin avec son identifiant Codex. Ponytail, Watch et Apify disposent de manifests dont les versions amont vérifiées correspondent aux versions observées.

Après installation, inspecter les hooks de Ponytail et Watch et utiliser les mécanismes de confiance de Codex lorsqu'ils sont nécessaires. Ne pas recopier un ancien `trusted_hash` ni désactiver les contrôles pour éviter cette étape. La préférence Ponytail est **full** ; la rétablir par les commandes du plugin après installation.

Pour Apify, utiliser l'authentification proposée par son MCP et `apify login` si le workflow CLI est utilisé. Cette restauration n'autorise pas à lancer des Actors payants.

## 5. Installer les skills depuis les sources

Les commandes de `skill_bundle` utilisent trois marqueurs à remplacer :

- `<SKILL_INSTALLER>` : chemin du script `install-skill-from-github.py` du skill système `skill-installer` de cette installation ; le découvrir sans copier le chemin Windows d'origine.
- `<AGENT_SKILLS>` : `~/.agents/skills`, pour conserver le périmètre personnel observé.
- `<CODEX_SKILLS>` : `$CODEX_HOME/skills` si cette variable existe, sinon `~/.codex/skills`.

Le helper accepte `--repo`, `--ref`, `--path`, `--dest` et `--name`. Un chemin source est un **dossier entier**. Conserver scripts, ressources, références et licences. Si le helper n'est pas disponible, récupérer le dépôt au commit indiqué et copier les mêmes dossiers ; contrôler la révision avant copie.

HyperFrames s'installe avec ses **21** entrées `covers_skills`. Les autres commandes concernent Humanizer, Find Skills, Excalidraw Diagram Generator, Impeccable, Security Audit de Cloudflare, PDF et Playwright. Ne pas installer une deuxième copie si un package équivalent fournit déjà le même skill. Le helper refuse un dossier existant : comparer, sauvegarder et résoudre ce cas au lieu de supprimer aveuglément.

Pour Excalidraw, installer le dossier complet dans `<AGENT_SKILLS>` : scripts Python, références et modèles inclus. Les scripts utilisent uniquement la bibliothèque standard Python ; les bibliothèques d'icônes restent facultatives.

Pour Impeccable, installer le dossier complet dans `<AGENT_SKILLS>`, `scripts/engine-checksums.txt` inclus. Au premier lancement, `scripts/impeccable.cmd` (Windows) ou `scripts/impeccable` télécharge son moteur depuis les releases GitHub du même dépôt et le refuse si son SHA-256 ne correspond pas ; `IMPECCABLE_BIN` désigne un moteur déjà installé.

Pour Security Audit, utiliser `<CODEX_SKILLS>` et conserver le dossier entier ainsi que la licence MIT du même commit. Node.js exécute ses validateurs sans dépendance npm. Le skill est autonome : aucun plugin, hook, MCP ou compte Cloudflare à configurer. Les audits complets nécessitent des sous-agents et le bac à sable défini dans le skill ; cette installation ne lance aucun audit.

Pour Cartoon 3D Short, installer le dossier complet depuis la branche `claude` de ce dépôt dans `<CODEX_SKILLS>`, puis installer ce que liste son `DEPENDENCIES.md`. La clé Fish Audio n'est pas fournie.

Pour I Have ADHD, installer le dossier depuis le commit indiqué dans l'inventaire dans `<CODEX_SKILLS>/i-have-adhd`, et y conserver la licence MIT de ce même commit. Fusionner [i-have-adhd-hook.json](i-have-adhd-hook.json) dans `$CODEX_HOME/hooks.json` (ou `~/.codex/hooks.json` si `CODEX_HOME` n'est pas défini), en conservant les autres hooks et sans dupliquer cette entrée. Le hook lit le skill à chaque `SessionStart`, y compris après compaction. Il faut ensuite l'examiner et l'approuver dans `/hooks` avant qu'il s'exécute ; ne jamais recopier une validation de confiance d'une autre machine. Une fois chargé, dire « stop adhd mode » ou « normal mode » pour le désactiver dans la session courante ; une nouvelle session, reprise ou compaction le recharge.

Pour Frontend, vérifier le SHA-256 de `local-skills/frontend/SKILL.md`, puis copier le dossier dans `<AGENT_SKILLS>/frontend`. C'est la seule copie de skill fournie directement sur cette branche, faute de source amont connue.

## 6. Configurer REA une seule fois

Définir `GHIDRA_INSTALL_DIR`, `JAVA_HOME` et `REA_JADX_MCP_JAR` avec les chemins de la destination si les providers correspondants sont installés. Exécuter la commande `setup --dry-run` de l'inventaire, examiner ses fichiers et son périmètre, puis appliquer ce même périmètre avec `--yes` dans le cadre de la restauration autorisée. Le setup installe aussi le skill ; ne pas le recopier séparément.

La source emploie un lancement `cmd.exe /d /c npx -y rea-agents@6.5.0 mcp` sous Windows et un délai de démarrage de 30 secondes. Laisser le setup générer le lancement adapté à l'OS, puis comparer le serveur et ses variables. Si le délai doit être conservé, fusionner `startup_timeout_sec = 30` dans `[mcp_servers.rea]` sans écraser les autres MCP.

## 7. Retrouver les plugins de compte

Pour chaque `account_plugin`, essayer l'identifiant exact `plugin_id` via la commande `install`. Si ce catalogue distant n'est pas accessible en CLI, utiliser `/plugins` ou l'annuaire de l'application ChatGPT de bureau et chercher le titre et l'identifiant distant indiqués.

Gmail, Google Drive, GitHub, Mermaid Chart, Plugin Creator et Superpowers sont recensés séparément. Superpowers ne demande aucune connexion de compte et ne fournit pas de hook. Connecter les comptes appropriés et respecter les restrictions de l'espace. Une installation ne transfère pas l'authentification : terminer en indiquant **autorisation requise** si l'utilisateur doit intervenir. Ne pas tester en lisant des mails ou documents, ou en envoyant un message, sans demande correspondante.

## 8. Vérifier et rendre compte

1. `python scripts/check_inventory.py` valide cette recette sans rien installer.
2. Après restauration : `codex plugin list --json` et `codex mcp list` doivent retrouver les composants correspondants, avec leur état réel.
3. Vérifier chaque nom de `covers_skills` dans les emplacements de la destination ou les skills fournis par un plugin. Redémarrer la session pour charger les nouveaux outils.
4. Pour REA, utiliser `doctor --client codex --json` puis vérifier l'apparition de ses outils dans la nouvelle session. Une déclaration MCP seule ne prouve pas la connexion.
5. Présenter une ligne par composant : **installé**, **déjà présent**, **autorisation requise** ou **bloqué**, avec la raison et la prochaine action. Ne pas marquer la restauration complète tant qu'un composant demandé manque.

## Références officielles

- [Commandes Codex](https://learn.chatgpt.com/docs/developer-commands)
- [Sources de marketplaces et packaging](https://developers.openai.com/plugins/build/plugins)
- [Emplacements des skills](https://learn.chatgpt.com/docs/build-skills)
- [Configuration utilisateur](https://learn.chatgpt.com/docs/config-file/config-basic)

Après une évolution de la configuration, actualiser cette recette depuis les réglages et installations effectifs de la machine concernée. Les sources Git sont fixées ; les mises à jour demandent de vérifier un nouveau commit, pas de substituer silencieusement `latest`.
