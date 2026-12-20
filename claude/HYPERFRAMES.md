# HyperFrames : installation, transcription, sons gratuits et spots pub

Ce guide complète [INSTALL.md](INSTALL.md) pour le plugin `hyperframes@hyperframes` (version 0.10.56, mise à jour le 20 décembre 2026).

Pour la création de vidéos, des instructions supplémentaires sont dans [decisions-setup-cartoon-short-hyperframes/](decisions-setup-cartoon-short-hyperframes/README.md) : `PRODUCER_LOW_MEMORY_MODE=false`, Python HyperFrames (`HYPERFRAMES_PYTHON`) et règles de son. Les modifications de la section 4 (sources audio de Gavri dans `media-use`, modèle multilingue `small`) y sont obligatoires.

## 1. Installer

```bash
winget install Gyan.FFmpeg          # Node >= 22 et Chrome sont aussi requis
claude plugin marketplace add "heygen-com/hyperframes#v0.10.56"
claude plugin install hyperframes@hyperframes --scope user
```

La marketplace est fixée sur un tag publié sur npm. Le lanceur du plugin exécute la CLI `hyperframes@<version du plugin>`. Or la branche `main` de HeyGen peut être en avance sur npm : la CLI échoue alors avec `No matching version found`. Pour mettre à jour, prendre la version `latest` de `npm view hyperframes dist-tags`, changer le tag ci-dessus, puis réappliquer la section 4.

Vérification, depuis un dossier de projet :

```bash
node ~/.claude/plugins/cache/hyperframes/hyperframes/<version>/skills/hyperframes/scripts/plugin-cli.mjs doctor
```

## 2. whisper.cpp (transcription)

Pas de compilation sous Windows : prendre le binaire officiel.

1. Télécharger `whisper-bin-x64.zip` depuis la release la plus récente de [ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp/releases) qui contient des binaires Windows (build `b5454` le 16 novembre 2026 ; les tags `v1.9.x` récents n'en ont pas).
   ```bash
   gh release download b5454 -R ggml-org/whisper.cpp -p whisper-bin-x64.zip
   ```
2. Extraire dans `%LOCALAPPDATA%\whisper.cpp`.
3. Déclarer le binaire pour HyperFrames (variable utilisateur), puis redémarrer le terminal ou VS Code :
   ```powershell
   [Environment]::SetEnvironmentVariable('HYPERFRAMES_WHISPER_PATH', "$env:LOCALAPPDATA\whisper.cpp\Release\whisper-cli.exe", 'User')
   ```
4. Utiliser un modèle **multilingue**. Le défaut de la CLI est `small.en`, qui ne comprend que l'anglais, et aucune variable ne permet de le changer. Il faut donc passer `--model small` à chaque appel (`medium` ou `large-v3` pour un audio difficile).
   ```bash
   hyperframes transcribe assets/voix.wav --engine whisper --model small --language fr
   ```
   Le modèle se télécharge au premier appel dans le cache HyperFrames (environ 470 Mo pour `small`).

Test du 16 novembre 2026 (i5-1145G7, sans GPU dédié) : phrase française de 6,5 s générée par la voix Windows Hortense, transcription exacte en 25 s, téléchargement du modèle compris.

### Sous Linux (PC d'origine)

HyperFrames compile lui-même whisper.cpp au premier `transcribe` : binaire dans `~/.cache/hyperframes/whisper/whisper.cpp/build/bin/whisper-cli`, modèles dans `~/.cache/hyperframes/whisper/models/`. Il faut `git`, `cmake` et un compilateur C (`sudo apt-get install -y git cmake build-essential`).

Depuis la version 0.9.99, HyperFrames refuse d'exécuter du code depuis un cache modifiable par le groupe. Si `~/.cache` est en `drwxrwxr-x` (réglage par défaut d'Ubuntu), `doctor` affiche « whisper-cpp Not found » et `transcribe` échoue, alors que le binaire existe. Corriger les droits, si tu es le seul membre de ton groupe (sinon définir `HYPERFRAMES_CACHE_DIR` vers un dossier privé) :

```bash
chmod go-w ~/.cache ~/.cache/hyperframes
```

Vérifié le 26 novembre 2026 : `doctor` retrouve whisper-cli sans aucune variable, et une phrase de 3,4 s est transcrite avec ses timecodes mot à mot en 44 s (i3-7100U). Le modèle `small` multilingue se télécharge au premier appel (environ 470 Mo).

### Les trois outils de transcription du setup

| Outil | Sert à | Où |
|---|---|---|
| Fish Audio, `with-timestamp` | timecodes des mots des voix Fish des shorts (`words.json`), en même temps que l'audio | `make_fish_voice.py` et `make_fish_lines.py` du skill `cartoon-3d-short` : aucune transcription nécessaire |
| openai-whisper (Python) | voix Piper, contrôle des timings, transcription d'une voix existante pour les shorts | `uv tool install openai-whisper`, commande `whisper`, modèles dans `~/.cache/whisper` (`small`, `medium` et `large-v3-turbo` sont multilingues) |
| whisper.cpp | `hyperframes transcribe` (sous-titres, timecodes des vidéos HyperFrames) | ce guide |

### Lequel choisir

Test du 16 décembre 2026, voix anglaise de 66 s (217 mots), i5-1145G7 :

| Modèle | Voix seule | Avec musique et bruitages | Temps |
|---|---|---|---|
| whisper.cpp `small` | 0 faute | 2 fautes | 18 s |
| openai-whisper `small.en` | 0 faute | 2 fautes | 39 s |
| openai-whisper `large-v3-turbo` | 0 faute | 0 faute | 87 s |

- Voix propre : whisper.cpp `small` (`hyperframes transcribe --model small`).
- Audio avec musique ou accent : `large-v3-turbo`.

## 3. Sons et musiques gratuits

Ordre de recherche :

1. **Sons composés par script** pour l'interface et le mouvement (whoosh, clic, pop, montée, impact, nappe simple). Le script est gardé dans le projet (`assets/sfx/make_sfx.py` ou commandes FFmpeg) pour pouvoir regénérer le son. Pas de crédit à mettre. Recettes testées :
   ```bash
   ffmpeg -f lavfi -i "anoisesrc=d=0.6:c=pink:a=0.5" -af "highpass=f=300,lowpass=f=3000,afade=t=in:d=0.25,afade=t=out:st=0.3:d=0.3" whoosh.wav
   ffmpeg -f lavfi -i "sine=f=2000:d=0.04" -af "afade=t=out:st=0:d=0.04" click.wav
   ffmpeg -f lavfi -i "aevalsrc='0.5*sin(2*PI*(200+800*t)*t)':d=1.5" -af "afade=t=in:d=1.2,afade=t=out:st=1.4:d=0.1" riser.wav
   ```
   **Venv Python des sons (PC joseph)** : `~/claude-server/au-bon-etudiant/spot/outils/.venv`, créé avec `uv` (le Python système n'a ni pip ni numpy). Sert à lancer les scripts `make_sfx.py`. Contient numpy et scipy. Lancer : `<venv>/bin/python make_sfx.py`.
2. **Openverse**, sans compte ni clé. Il indexe Freesound pour les bruitages et les morceaux Jamendo sous CC BY pour la musique.
   ```bash
   curl "https://api.openverse.org/v1/audio/?q=whoosh&license=cc0,by&source=freesound"   # bruitages
   curl "https://api.openverse.org/v1/audio/?q=calm&license=cc0,by&source=jamendo"       # musique
   ```
   Télécharger le champ `url` et reprendre le champ `attribution` dans les crédits. Ne pas filtrer avec `category=` : il ne renvoie aucun résultat.
3. **Freesound** en direct, quand Openverse ne trouve rien de bon.
   - Compte gratuit sur [freesound.org](https://freesound.org), puis clé API sur [freesound.org/apiv2/apply](https://freesound.org/apiv2/apply).
   - Mettre la clé dans la variable utilisateur `FREESOUND_API_KEY`.
   - Requête : `https://freesound.org/apiv2/search/text/?query=whoosh&filter=license:"Creative Commons 0"&fields=id,name,username,license,previews&token=$FREESOUND_API_KEY`
   - Télécharger `previews["preview-hq-mp3"]`. Le fichier original exige OAuth2.
4. **Jamendo** en direct, pour plus de musiques que celles indexées par Openverse.
   - Compte gratuit sur [devportal.jamendo.com](https://devportal.jamendo.com), puis créer une application pour obtenir un `client_id`.
   - Mettre le `client_id` dans la variable utilisateur `JAMENDO_CLIENT_ID`.
   - Requête : `https://api.jamendo.com/v3.0/tracks/?client_id=$JAMENDO_CLIENT_ID&format=json&limit=10&tags=chill&include=licenses&audioformat=mp32`
   - Lire `license_ccurl`. Télécharger `audiodownload` si `audiodownload_allowed` vaut `true`, sinon `audio`.
   - L'API Jamendo est gratuite pour un usage non commercial.

Licences : CC0 et CC BY de préférence. La plupart des morceaux Jamendo sont CC BY-NC (pas d'usage commercial) : à réserver aux vidéos non commerciales, avec accord. Chaque fichier qui n'est pas CC0 est crédité dans `CREDITS.md` (titre, auteur, licence, lien) ; ces crédits accompagnent la vidéo publiée.

Le catalogue HeyGen et MusicGen ne servent que sur demande.

**Choisir la musique quand Codex est installé** : télécharger 3 à 5 candidats, puis faire écouter chacun en entier par `gpt-6.3-astra` (`codex exec … -m gpt-6.3-astra -c model_reasoning_effort=medium`). Il les entend par extraits sortis en WAV base64 dans le terminal (`ffmpeg -v error -ss <s> -t 20 -i <f> -ac 1 -ar 22050 -f wav - | base64 -w0`), sans whisper. Il rend ambiance, tempo, voix éventuelles (rédhibitoires), meilleur passage avec la seconde d'entrée sur une mesure forte, puis son choix.

## 4. Modifications locales des skills du plugin

Le plugin est installé tel quel depuis HeyGen. Les modifications ci-dessous sont faites à la main dans `~/.claude/plugins/cache/hyperframes/hyperframes/<version>/` (les skills sont à la racine du plugin depuis la 0.10 ; dans `skills/` avant) et **disparaissent à chaque mise à jour du plugin**. Les réappliquer après chaque changement de version.

En cas de conflit avec une nouvelle version, ces modifications l'emportent : on les garde, et on prend la nouvelle version pour tout le reste. Le script [apply_local_edits.py](decisions-setup-cartoon-short-hyperframes/hyperframes/apply_local_edits.py) les réapplique à partir de cette section, sans rien dupliquer s'il est relancé. Il s'arrête si un point d'ancrage a disparu : adapter alors cette section à la nouvelle version. Le passer aussi sur les copies autonomes de `~/.claude/skills/` si elles existent :

```bash
python3 claude/decisions-setup-cartoon-short-hyperframes/hyperframes/apply_local_edits.py ~/.claude/plugins/cache/hyperframes/hyperframes/<version> plugins/personal-skills/skills
```

1. `media-use/SKILL.md`, ligne `| Transcripts |` du tableau : remplacer la commande par
   `` `npx hyperframes transcribe --model small` (Parakeet or whisper; always pass a multilingual model: `small` by default, `medium` or `large-v3` for hard audio; never `*.en`) ``
2. `hyperframes-cli/SKILL.md` : remplacer `` run `transcribe`, then `` par `` run `transcribe --model small` (multilingual; never a `*.en` model), then ``.
3. Supprimer toute la doc des envois à HeyGen (`events`, `feedback`, télémétrie) : elle coûte des tokens pour rien. Fichiers, sections et lignes visés : `DROP_*` et `SUBS` du script.
   Télémétrie du CLI coupée aussi, une fois par PC : `npx hyperframes telemetry disable`.
4. `media-use/SKILL.md` : insérer la section suivante juste avant `## Looks on real footage`.

````markdown
## The person's audio sources (their standing request; overrides the table and sign-in step for music and SFX)

Get music and sound effects from these sources, in this order. Use the HeyGen catalog or MusicGen only when the person asks for them.

1. **Sounds we compose ourselves.** For UI and motion sounds (whoosh, click, pop, riser, impact, drone, simple tonal bed), write a script in the project, such as `assets/sfx/make_sfx.py` (numpy, written to WAV) or ffmpeg `aevalsrc`, `sine` and `anoisesrc` filters. Keep the script so the sound can be regenerated. These sounds need no credit.
   Tested recipes: whoosh `ffmpeg -f lavfi -i "anoisesrc=d=0.6:c=pink:a=0.5" -af "highpass=f=300,lowpass=f=3000,afade=t=in:d=0.25,afade=t=out:st=0.3:d=0.3" whoosh.wav`; click `ffmpeg -f lavfi -i "sine=f=2000:d=0.04" -af "afade=t=out:st=0:d=0.04" click.wav`; riser `ffmpeg -f lavfi -i "aevalsrc='0.5*sin(2*PI*(200+800*t)*t)':d=1.5" -af "afade=t=in:d=1.2,afade=t=out:st=1.4:d=0.1" riser.wav`.
2. **Openverse** for sound effects and music. No key is needed. Sound effects: `https://api.openverse.org/v1/audio/?q=<word>&license=cc0,by&source=freesound`. Music: the same with `source=jamendo` (CC BY Jamendo tracks only). Download the result's `url` and credit it with its `attribution` field. Do not use `category=`: it returns nothing.
3. **Freesound** directly (`https://freesound.org/apiv2/search/text/?query=<word>&filter=license:"Creative Commons 0"&fields=id,name,username,license,previews&token=$FREESOUND_API_KEY`) when Openverse has no good match. It needs a free API key in `FREESOUND_API_KEY`. Download `previews["preview-hq-mp3"]`; the original file needs OAuth2.
4. **Jamendo** directly (`https://api.jamendo.com/v3.0/tracks/?client_id=$JAMENDO_CLIENT_ID&format=json&limit=10&tags=<mood>&include=licenses&audioformat=mp32`) for more music than Openverse indexes. It needs a free `client_id` in `JAMENDO_CLIENT_ID`. Check `license_ccurl`, and download `audiodownload` when `audiodownload_allowed` is true, otherwise `audio`.

Licences: prefer CC0 and CC BY. Most Jamendo tracks are NonCommercial (BY-NC). Use one only when the video is non-commercial and the person agrees. Credit every non-CC0 file in `CREDITS.md`, as the SFX rules require. When a key is missing, ask the person for it once, then fall back to the next source.
````
5. `hyperframes/references/types/launch.md` : insérer avant `## Real UI, never a mockup` le renvoi vers [references/spots-1600](references/spots-1600/README.md) (texte : `SPOTS_1600` du script).

6. `hyperframes/SKILL.md` : insérer le bloc suivant juste avant `## Contract` (texte entre les deux balises ````markdown ; le guide détaillé est [references/studio-films](references/studio-films/README.md)).

````markdown
## Studio standard (every film: launch, promo, 1600 spot, explainer)

Read `~/.claude/plugins/marketplaces/gavri-plugins/claude/references/studio-films/README.md` in full before writing STORYLINES.md, and again before the first render. What the person explicitly asks for always wins over this standard.

1. Reference study first, never skipped. Look on this PC first (`gavri-plugins/claude/references/`, earlier `references/` folders in `~/claude-server/`); else find and download the best references (yt-dlp). Watch them yourself, since you build the film: timestamped sheets, 8–10 fps on fast passages, stills either side of each cut. Read the transcript: YouTube captions, else whisper. Astra (Codex) watches and listens as a second opinion. Nothing relevant found: ask the person for references.
2. The person picks a storyline (three, per `references/story.md`), then validates the script. From then on, work autonomously to the delivered file: no validation stops, take the hours needed (2 h and more), never stop at the first correct version.
3. Push HyperFrames to its maximum: it is a full motion-design and editing tool (registry blocks, masks, transitions, canvas, WebGL, three.js, shaders, motion blur, kinetic type), not only an assembly layer. Use everything else as well whenever the film gains from it: Blender for 3D that must look real (about 80 % of 3D shots: pre-rendered plates or passes, or baked GLB when HyperFrames must drive the object), Python (NumPy, OpenCV, Pillow) for compositing and measuring, FFmpeg for encoding and sound. The tool table is in the guide.
4. Every shot has a visual action; transitions are caused by objects on screen (match cuts, morphs, an object becoming the next world); motion design is dense, rich and polished, with one carrier the eye follows. Sound is designed with the picture from the first cut.
5. Loop: render, watch it yourself, Astra watches and listens, Sol (Codex) reviews art direction, story and honesty, fix with timestamps, re-render, until both answer "ready". Check the numbers: frame count, freezes, LUFS, clipped highlights, pixel-exact handoffs between tools.
6. Deliver on Drive (master in 5 MB parts with a PowerShell joiner, plus a phone 720p version under 5 MB). Then retro: write the lessons into the guide's log; a lesson that extends or contradicts this skill is edited here through `claude/HYPERFRAMES.md` § 4 and `apply_local_edits.py`: add what proved better, remove what proved wrong. Never a new skill.
````

7. `hyperframes/SKILL.md`, premier paragraphe : remplacer `Use it unless another framework or a plain browser recording is asked for.` par `Use it for every video unless another framework or a plain browser recording is asked for, and push it to its limits: Blender, Python and FFmpeg feed it whenever the film gains from it (Studio standard below).`
8. `hyperframes/SKILL.md`, boucle de travail : la ligne du film de plus de 15 s commence par `the reference study and the studio guide (Studio standard),` ; la ligne `Render when the person approves the Studio preview…` est remplacée par la règle d'autonomie (texte : `RENDER_LINE` du script).
9. `hyperframes/references/sound.md` : la phrase « deliver silent… writing music in code: nobody can hear whether it is good » est remplacée (Astra écoute ; son conçu avec l'image). Texte : `SOUND_LINE` du script.
10. `hyperframes/references/review.md` : « Say that you measured the audio without hearing it. » → dire si Astra a écouté ; « A second pass only when a P0 is still open. » → boucle jusqu'au verdict « ready » d'Astra et de Sol ; la note de livraison (« mark the audio as unmeasured… ») précise si Astra a écouté.
11. `hyperframes/references/types/3d.md` : ajout après le premier paragraphe du choix Blender / three.js (texte : `BLENDER_3D` du script).

Toutes ces modifications viennent du film Astra du 2026-12-20 et de la boucle d'amélioration du guide studio : une leçon qui complète ou contredit le skill s'ajoute ici, puis `apply_local_edits.py` la réapplique.

## 5. Spots publicitaires (référence 1600.agency)

Pour un spot pub en motion design, lire d'abord [references/spots-1600/README.md](references/spots-1600/README.md) : veille terminée sur 12 films de 1600.agency (descriptions plan par plan par astra), gabarit de spot muet de 51 s, règles de lecture, recette de production HyperFrames (captures réelles, gros plans, appuis, son), pièges et défauts que les revues relèvent toujours, modèles de prompts. Pas de nouvelle veille à faire. Le skill installé y renvoie aussi (point 5 de la section 4).

## 6. Films de qualité client (guide studio)

Pour tout film (lancement, promo, spot 1600, explainer), lire [references/studio-films/README.md](references/studio-films/README.md) : niveau d'exigence par défaut, étude de référence, outil pour chaque besoin (Blender, Python, FFmpeg autour d'HyperFrames), recettes éprouvées, robustesse des rendus longs, boucle de revues Astra + Sol, contrôles chiffrés, défauts récurrents, livraison et journal des leçons. Le skill installé l'impose (bloc « Studio standard », point 6 de la section 4). Chaque film y ajoute ses leçons ; celles qui changent le skill passent par la section 4.
