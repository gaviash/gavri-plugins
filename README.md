# Gavri Plugins

> **Agent Claude Code : pour restaurer la config Claude Code, suis [claude/INSTALL.md](claude/INSTALL.md).**

Catalogue privé de plugins réutilisables dans ChatGPT et Codex.

Ajout Claude Code du **20 octobre 2026** : [Security Audit de Cloudflare](https://github.com/cloudflare/security-audit-skill), skill autonome installé depuis un commit fixé. La source, la commande de réinstallation et les vérifications figurent dans [l’inventaire Claude](claude/inventory.json) et son [guide](claude/INSTALL.md).

Ajout Claude Code du **23 octobre 2026** : le mod fait maison [handoff](plugins/handoff/README.md) (`/handoff` rédige le contexte de la conversation à coller dans une nouvelle session), le mod [session-band](https://github.com/johnnyvizz/claude-kit), le mod intégré d'Anthropic **You Should Know** (activé avec `claude plugin enable cc-plugin-you-should-know@builtin`) et le skill [Excalidraw Diagram Generator](https://github.com/github/awesome-copilot/tree/main/skills/excalidraw-diagram-generator). Sources et commandes d'installation dans [l’inventaire Claude](claude/inventory.json).

Ajout Claude Code du **29 octobre 2026** : le mod fait maison [cache-warm](plugins/cache-warm/README.md) (`/warm 3h` garde le prompt cache chaud pendant une pause, `/warm off` l'arrête). La version 0.1.4 programme le ping une minute avant l'expiration estimée du cache, affiche le temps restant et le dernier résultat, partage son échéance avec le bandeau, y affiche le résultat horodaté du ping et ses tokens de cache, et attend une mesure si le cache est inconnu. Il se met en pause lorsqu'un quota épuisé est connu.

Ajout Claude Code du **16 novembre 2026** : le skill [i-have-adhd](https://github.com/ayghri/i-have-adhd) (réponses adaptées à un lecteur TDAH), chargé dans chaque session par un hook `SessionStart`, et le [guide HyperFrames](claude/HYPERFRAMES.md) (version 0.9.56, whisper.cpp multilingue, sources de sons gratuites).

Ajout Claude Code du **26 novembre 2026** : le dossier facultatif [decisions-setup-cartoon-short-hyperframes](claude/decisions-setup-cartoon-short-hyperframes/README.md), avec des instructions supplémentaires pour la création de vidéos (décisions, mémoire, films, projet Remotion et modèles 3D, réglages HyperFrames).

Ajout Claude Code du **18 décembre 2026** : le skill fait maison [vitrine-premium](plugins/personal-skills/skills/vitrine-premium/SKILL.md), méthode pour livrer dès la V1 un site vitrine ou une landing très animé (références étudiées en vrai, détourés, GSAP/Lenis, revue indépendante, audit responsive, 11 scripts testés). Il est **manuel** : `/vitrine-premium`, jamais chargé ni lancé par le modèle, règle désormais appliquée à tous les skills faits maison (voir [le guide](claude/INSTALL.md)).

Mise à jour Claude Code du **3 novembre 2026** : le skill [cartoon-3d-short](plugins/personal-skills/skills/cartoon-3d-short/SKILL.md) utilise ANGLE EGL par défaut sous Linux et réutilise Chrome entre les captures. Son [guide des dépendances](plugins/personal-skills/skills/cartoon-3d-short/DEPENDENCIES.md) décrit l'accès au GPU Intel. Sur deux captures de test à 25 %, le déblocage du GPU et le script optimisé ont ramené le temps total de 58,6 s à 16,9 s ; ce résultat ne prédit pas la durée d'un film complet.

La version **1.5.1** ajoute un [guide de mise en scène](plugins/personal-skills/skills/cartoon-3d-short/references/STAGING.md) : progression du récit, jeu comique, cadrage vertical, motion design explicatif et vérification temporelle. Elle corrige les prescriptions de mouvement permanent de caméra et distingue les mesures de référence des règles applicables à un nouveau film.

**[Voir les ensembles inclus](INVENTAIRE.md)** : HyperFrames, Humanizer, REA, Watch et les autres outils ajoutés, regroupés sans doublons. Les fichiers et versions sont détaillés dans l'[inventaire technique](config/inventory.json). La liste est actualisée à chaque export.

## Catalogue

| Plugin | Usage | Source |
| --- | --- | --- |
| [Humanizer](plugins/humanizer/skills/humanizer/SKILL.md) | Réécrire un texte naturellement en conservant son sens et ses faits | [blader/humanizer](https://github.com/blader/humanizer), licence MIT |
| [Skills personnels](plugins/personal-skills/skills) | PDF, Playwright, vidéo, HyperFrames et reverse engineering | Copie des 14 autres skills personnels conservés (skills HyperFrames de la version 0.10.56, avec les modifications manuelles), avec leurs ressources locales |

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

Export du 18 octobre 2026 : **26 skills personnels** et **4 plugins supplémentaires sauvegardés** : Watch, Ponytail, GitHub et Mermaid Chart. Humanizer est dans son plugin dédié ; les 25 autres skills sont dans **Gavri — Skills personnels**. Les composants intégrés à Codex et Base44 sont exclus du dépôt et des prochains exports.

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
