# Décisions et setup : Cartoon Short et HyperFrames

**Instructions supplémentaires, facultatives, pour la création de vidéos.** Ce dossier n'est pas nécessaire au reste de la config Claude Code ([INSTALL.md](../INSTALL.md)). Installe-le seulement sur un PC qui doit produire des vidéos avec la même qualité que le PC Linux d'origine (shorts cartoon 3D avec `cartoon-3d-short`, spots avec HyperFrames).

Il rassemble ce qui n'existait que sur ce PC au 26 novembre 2026 : les décisions de Gavri, la mémoire de Claude, les scripts, plans et revues des films livrés, le projet Remotion avec ses modèles 3D, et les réglages machine.

## Contenu

| Dossier ou fichier | Contenu |
|---|---|
| [DECISIONS.md](DECISIONS.md) | **À lire en premier.** Toutes les règles et tous les réglages retenus : ordre de priorité, HyperFrames (sources audio, modèle multilingue, `PRODUCER_LOW_MEMORY_MODE`), voix Fish, son sans voix, script, image, revues. |
| [memory/](memory/) | La mémoire de Claude (22 fiches et l'index `MEMORY.md`) : chaque décision avec sa date et sa raison, et l'historique de chaque film. |
| [lessons/](lessons/) | `topics_used.txt` (sujets déjà traités), `ideas_backlog.md` et les dossiers d'idées, `lessons-fridge/` (leçons tirées du frigo, analyses Claude et Codex, synthèse). |
| [films/](films/) | Pour chaque film : script, `lines.tsv`, `keys.txt`, plans, revues Codex, listes d'erreurs, scripts audio (`fetch_sounds.py`, mixage, composition de musique), `CREDITS.md`, scripts d'assemblage. Les films livrés sont `ice-short` (Tudor), `fram-short`, `marathon-short`, `fridge-short` et `lemon-short`. Les autres dossiers sont des essais ou des idées. |
| [remotion-shorts/](remotion-shorts/) | Le projet Remotion + three.js de tous les films : `src/videos/<film>` (dont `marathon_style`, le template de départ), `scripts/`, `public/*/kenney` (32 modèles `.glb` utilisés) et le `package-lock.json`. |
| [uacn-spot/](uacn-spot/) | Le spot HyperFrames UACN v2 : `index.html`, les crédits audio, les outils de mixage et de composition (`audio/tools/compose_styles.py` et `score_lib.py`). |
| [hyperframes/](hyperframes/) | `python-4threads`, la liste des paquets du Python HyperFrames et `apply_local_edits.py`, qui réapplique les modifications manuelles après une mise à jour. |
| [cartoon-short/](cartoon-short/) | La liste des paquets du venv du skill (numpy, scipy, piper-tts). |
| [settings.local.example.json](settings.local.example.json) | Les autorisations de ce PC, pour information seulement (voir l'étape 7). |

Non inclus, car trop lourds ou régénérables : les rendus (`out/`, `renders/`, mp4), les fichiers audio (wav, mp3), les caches de voix Fish, `node_modules` et les kits complets de modèles. Les dossiers `~/ref-compare` (veille Ricks Clips) et le kit d'essai `kit-test` n'existent plus sur ce PC ou contiennent du contenu tiers : ils ne sont pas repris. Les conclusions utiles sont dans `memory/` et dans le skill.

## Installation sur un autre PC

Prérequis : la config de base est installée ([INSTALL.md](../INSTALL.md)), avec le skill `cartoon-3d-short` et ce que liste son `DEPENDENCIES.md`, ainsi que le plugin HyperFrames installé avec [HYPERFRAMES.md](../HYPERFRAMES.md).

1. **Modifications HyperFrames** : appliquer la section 4 de [HYPERFRAMES.md](../HYPERFRAMES.md) aux skills du plugin, avec [hyperframes/apply_local_edits.py](hyperframes/apply_local_edits.py). Elle ajoute les sources audio de Gavri dans `media-use` et le modèle multilingue `--model small` dans `media-use` et `hyperframes-cli`. Ne pas sauter cette étape.
2. **Variable de rendu** : ajouter dans `~/.claude/settings.json`
   ```json
   "env": { "PRODUCER_LOW_MEMORY_MODE": "false" }
   ```
3. **Python HyperFrames** (outils audio locaux : TTS Kokoro, torch CPU) :
   ```bash
   uv venv ~/.local/share/hyperframes/venv --python 3.13
   uv pip install --python ~/.local/share/hyperframes/venv/bin/python -r hyperframes/venv-requirements.txt --extra-index-url https://download.pytorch.org/whl/cpu
   install -m 755 hyperframes/python-4threads ~/.local/share/hyperframes/python-4threads
   ```
   Puis ajouter `"HYPERFRAMES_PYTHON": "<HOME>/.local/share/hyperframes/python-4threads"` dans le même bloc `env`. Mettre dans le script le nombre de threads matériels de la machine (`nproc`) à la place de 4. Sous Windows, remplacer le script par un `.cmd` qui fixe `OMP_NUM_THREADS`, `MKL_NUM_THREADS` et `MKL_DYNAMIC=FALSE`, puis lance `venv\Scripts\python.exe %*`.
4. **Venv du skill cartoon** : si `DEPENDENCIES.md` l'a déjà créé, vérifier seulement les versions avec [cartoon-short/venv-requirements.txt](cartoon-short/venv-requirements.txt) (Python 3.13).
5. **Clé Fish Audio** : elle est sur le Drive de Gavri, dans `Setup-Videos/fish-audio/api_key`. La copier dans `~/.config/fish-audio/api_key` (droits 600), ou la mettre dans la variable `FISH_API_KEY`. Ne jamais la mettre dans un dépôt.
6. **Projet Remotion** : copier [remotion-shorts/](remotion-shorts/) dans `~/remotion-shorts`, puis lancer `npm ci`. Les modèles des films sont déjà dans `public/`. Pour en ajouter d'autres, prendre les kits Kenney (CC0) :
   - Car Kit : https://kenney.nl/assets/car-kit
   - Fantasy Town Kit : https://kenney.nl/assets/fantasy-town-kit
   - Nature Kit : https://kenney.nl/assets/nature-kit

   Les zips téléchargés sur ce PC sont aussi sauvegardés dans `Setup-Videos/kenney-kits/` sur le Drive. Les extraire dans `~/remotion-shorts/assets-src/<kit>/`, puis copier les `.glb` voulus dans `public/<film>/kenney/`.
7. **Films et leçons** : copier `lessons/*` et `films/*` dans `~/claude-server/`, sauf `films/ice-short` et `films/whale-short`, qui vont dans `~/`. La mémoire et le skill citent ces chemins.
8. **Mémoire de Claude** : copier `memory/*` dans `~/.claude/projects/<dossier-projet>/memory/`. `<dossier-projet>` est le chemin du dossier de travail où Claude est lancé, avec chaque `/` (ou `\` et `:`) remplacé par `-`. Par exemple `~/claude-server` devient `-home-<utilisateur>-claude-server`. Si une mémoire existe déjà, fusionner les fichiers et les lignes de `MEMORY.md`.
9. **Autorisations** : `settings.local.example.json` est seulement indicatif. Il contient des chemins propres à ce PC (Linux). Ne pas l'appliquer tel quel. Ne reprendre une autorisation que si la même commande sert sur la nouvelle machine.
10. **Vérification** : relancer Claude Code, ouvrir une session dans le dossier de travail et demander de citer la règle sur les bruitages et la voix Fish par défaut. Les réponses attendues sont dans [DECISIONS.md](DECISIONS.md). Tester ensuite `make_fish_voice.py` du skill sur une ligne courte.

## Mise à jour

Quand une nouvelle décision est prise sur un PC, l'ajouter à [DECISIONS.md](DECISIONS.md) et à `memory/`, puis la pousser sur la branche `claude`.
