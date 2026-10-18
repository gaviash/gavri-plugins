# Gavri Plugins

Catalogue privé de plugins réutilisables dans ChatGPT et Codex.

## Catalogue

| Plugin | Usage | Source |
| --- | --- | --- |
| [Humanizer](plugins/humanizer/skills/humanizer/SKILL.md) | Réécrire un texte naturellement en conservant son sens et ses faits | [blader/humanizer](https://github.com/blader/humanizer), licence MIT |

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

Ce dépôt ne synchronise pas les connexions aux services ni l'ensemble de `config.toml`.
