# Décisions et réglages pour la création de vidéos

Instructions supplémentaires, en plus des skills `cartoon-3d-short` et HyperFrames. Elles résument les choix de Gavri et ce qui a été appris sur les films livrés (Tudor, Fram, marathon 1904, frigo, citron, spot UACN). Le détail et l'historique sont dans [memory/](memory/).

## 1. Ordre de priorité des règles

1. Les choix de Gavri (ce fichier et [memory/](memory/)).
2. Les règles de `SKILL.md` et de `references/` du skill (STAGING, DENSITY, ABSURD).
3. `STYLE_BIBLE.md` et `reports/` : ce sont des mesures pour calibrer, pas des règles.

Objectif de style : coller au maximum au style de la chaîne de référence (Ricks Clips) pour l'image, le mouvement et la narration, avec nos propres histoires et personnages. Ne jamais reprendre leurs scripts, personnages ou plans, ni mettre en ligne leurs vidéos.

## 2. HyperFrames

- **Sources audio** : ce sont celles de Gavri, inscrites dans le skill `media-use` (section « The person's audio sources ») : sons composés par script, puis Openverse, Freesound, Jamendo. Le catalogue HeyGen et MusicGen seulement sur demande. Texte exact à insérer : [../HYPERFRAMES.md](../HYPERFRAMES.md), section 4. À réappliquer après chaque mise à jour du plugin.
- **Transcription** : toujours un modèle multilingue, `--model small` (`medium` ou `large-v3` pour un audio difficile), jamais `*.en`. Même modification dans `media-use` et `hyperframes-cli` (section 4 du guide).
- **`PRODUCER_LOW_MEMORY_MODE=false`** dans `env` de `~/.claude/settings.json` : rendu en mode mémoire normal.
- **`HYPERFRAMES_PYTHON`** : Python dédié aux outils audio de HyperFrames (torch CPU, kokoro-onnx, soundfile). Le script [hyperframes/python-4threads](hyperframes/python-4threads) force 4 threads, sinon MKL limite torch aux cœurs physiques. Installation dans le [README](README.md).

## 2 bis. Transcription et timecodes

- **Voix Fish des shorts** : les timecodes mot à mot (`words.json`) viennent de l'API Fish elle-même (`/v1/tts/stream/with-timestamp`), dans la même réponse que l'audio. Aucune transcription n'est nécessaire.
- **openai-whisper** (Python, installé par Homebrew, commande `whisper`) : il sert aux voix Piper (`make_voice.sh`), au contrôle des timings et à la transcription d'une voix existante. Les modèles sont dans `~/.cache/whisper`.
- **whisper.cpp** : il sert à `hyperframes transcribe`. HyperFrames le compile lui-même dans `~/.cache/hyperframes/whisper/`. Sous Linux, `~/.cache` ne doit pas être modifiable par le groupe (`chmod go-w ~/.cache ~/.cache/hyperframes`), sinon la version 0.9.99 dit « Not found ». Détails : [../HYPERFRAMES.md](../HYPERFRAMES.md), section 2.
- Dans tous les cas, utiliser un modèle multilingue (`small`, `medium`, `large-v3`) dès que l'audio n'est pas sûr d'être en anglais.

## 3. Voix Fish Audio : la direction

### Ce qu'on veut entendre

**Un conteur très dynamique, dans tous les modes** (Gavri, 2026-11-09). Le narrateur **raconte** l'histoire, il ne la vit pas : c'est du storytelling, pas du théâtre.

- **L'énergie vient de l'emphase et du rythme.** Appuyer fort sur les mots clés, faire de grands écarts de hauteur, accélérer puis ralentir, chuchoter pour le suspense, frapper les surprises.
- **Une lecture calme et égale, sur le même ton partout, est un échec.** Deux lignes plates à la suite : en réécrire une.
- **L'émotion suit le sens de la phrase** : amusé, intrigué, inquiétant, émerveillé, pince-sans-rire, triomphant. Elle reste à la taille d'un conteur. C'est l'accent, la hauteur et le tempo qui portent l'intensité, pas les grandes émotions.
- Ni pleurs, ni sanglots, ni cris, ni gémissements. Une couleur de personnage seulement pour une réplique citée ou un vrai sommet, et toujours légère. `templates/lines_theatre_example.tsv` du skill, c'est du théâtre (sanglots, cris, pauses) : ce n'est **pas** le ton par défaut.

### Comment l'obtenir, ligne par ligne

La méthode complète est dans le skill (`SKILL.md`, « Directing the voice »). Générer **phrase par phrase** avec `make_fish_lines.py`, puis proposer 3 prises. Chaque ligne de `lines.tsv` a :

1. **Un tag de jeu au début**, qui dit comment la dire et avec quelle attitude : `[energetic storyteller, hitting the key words hard]`, `[hushed, leaning in, slow, building suspense]`, `[dry, amused, slow deadpan]`. Un simple `[excited]` est trop faible.
2. **Un nouveau tag là où la phrase tourne** : `[intrigued] His plan? [sudden punch, louder] Get his ship FROZEN in!`
3. **`[emphasis]` avant le mot clé**, au moins une fois par ligne.
4. **Peu de pauses** : une au plus par phrase, juste avant la révélation. Aucune pause intérieure dans le hook ni dans les 2 ou 3 premières phrases.
5. **Du contraste entre lignes voisines** : chuchoté, puis coup fort, puis liste rapide, puis révélation lente, puis chute pince-sans-rire.

| La ligne… | Vitesse | Silence après | Exemple de tag |
|---|---|---|---|
| Hook | 1.1 | 0,4-0,5 s | `[hushed, leaning in, building intrigue]` |
| Fait rapide | 1.15-1.4 | 0 | `[brisk, energetic, rattling it off]` |
| Image ou sensation | 0.9-1.0 | 0,1 | `[slow, big, full of wonder]` |
| Mauvaise nouvelle | 1.0-1.15 | 0,2 | `[sudden drop, low and ominous]` |
| Chute | 0.85-0.9 | 0,4-0,6 | `[dry, amused, slow deadpan]` |
| Fin | 0.9 | 0,6-0,9 | `[slow, warm, savoring each word]` |

**Le hook** doit frapper autant que son écriture : de l'entrain et un changement de ton net à l'intérieur de la phrase. Un hook dit sur un seul ton (« hushed, building intrigue » du début à la fin) est fade. Proposer plusieurs essais du hook seul avant de l'insérer dans la prise : fort puis incrédule, ou chuchoté puis coup fort.

### Réglages appris sur les films

- Modèle `s2.1-pro-free`, voix **Ethan** (`536d3a5e000945adb7038665781a4aca`). La clé est dans `~/.config/fish-audio/api_key`, jamais dans le chat ni dans un dépôt.
- Les tags longs (« punchy deadpan, absurdly confident ») ralentissent toute la phrase (2,8 mots/s). Un tag court `[dry, amused]` à la vitesse 1.25 donne 3,75 mots/s avec le même ton.
- Les tags « pitch rising / climbing / building » font tenir un mot en haut avant « and » (effet de suspension).
- Fish marque un arrêt sur chaque point. Garder les points voulus, puis raccourcir les pauses intérieures après coup : plus de 0,35 s ramenées à 0,25 s ([films/fridge-short/tighten_pauses.py](films/fridge-short/tighten_pauses.py)).
- Les capitales peuvent déformer un mot (« UGLIEST » devient « eugiliest ») : si cela arrive, écrire le mot en minuscules après `[emphasis]`.

## 4. Son

- **Aucune voix dans les bruitages.** Avant de choisir un son Freesound, lire son titre et ses tags. Écarter ceux qui mentionnent male, female, man, woman, voice, speech, vocal ou spell, ainsi que les sons « databending » (fragments de parole possibles). Préférer les sons tagués « synthesized ». Faire ce contrôle dans le script de téléchargement.
- Pas de bruit de fond continu (ni vent, ni vagues, ni foule).
- Un souffle léger à chaque changement de plan et à chaque mouvement de caméra, calé exactement sur le mouvement.
- Un bruitage discret, juste audible, à chaque action, synchronisé à l'image près. Les bruitages se posent à la fin, une fois l'image figée, sur les clés de caméra (`CAMS`) et les gestes.
- Musique de fond très légère et tranquille, « explicative » (modèle : section F du Tudor, basse pincée et arpège de vibraphone G-Em-C-D à 118 BPM, dans `films/ice-short/audio/`). La musique est au moins 24 LU sous la voix. Master à -14 LUFS.
- Sources : Openverse (sans clé), Free To Use (sans clé, attribution obligatoire, pas d'usage commercial en licence gratuite), Freesound et Jamendo (avec clé). CC0 de préférence. Chaque fichier qui n'est pas CC0 va dans `CREDITS.md`. Openverse bloque parfois les requêtes (Cloudflare) : passer alors par le HTML de la recherche Freesound.

## 5. Script et histoire

- Durée : environ 65 s pour chaque film, quel que soit le mode (le Fram, à 70 s, est la seule exception).
- Un seul fil : un personnage, un problème qui s'aggrave, une fin. Anglais simple.
- Phrases d'environ 13 mots qui relient une cause à son effet, parole presque continue. Les 13 mots sont une médiane, pas une obligation : sur les chutes et les gags, garder les petites phrases coupées et ne jamais fusionner un fragment pour atteindre la médiane.
- Aucune phrase de remplissage : chaque phrase dit un fait frappant. Couper tout gag ou détail accessoire, même vrai et drôle.
- Après chaque retouche, resynchroniser tous les fichiers dérivés (script, `lines.tsv`, `keys.txt`, plan).
- Les idées qui ont marché sur le frigo (résultat paradoxal en hook, faux succès, escalade de la même erreur, renversement « X doesn't do A, it does B ») sont à proposer, jamais à imposer : [lessons/lessons-fridge/](lessons/lessons-fridge/).
- Les sujets déjà traités sont dans [lessons/topics_used.txt](lessons/topics_used.txt). Les idées en réserve sont dans [lessons/ideas_backlog.md](lessons/ideas_backlog.md) : citron (fait), cheval qui compte, pari des anniversaires. Köpenick a été rejeté.

## 6. Image

- Extérieurs aussi premium que les intérieurs : soleil derrière l'objectif et sur le côté (`sunAz` vers ±125 à 140), ombres froides bleu-violet nettement plus sombres que les zones éclairées, grandes surfaces en tons calmes (sable, vieux rose, vert profond), accents vifs réservés à 1 ou 2 objets, ombres portées motivées (feuillage, avant-toits), une lumière locale sur l'objet héros, léger flou de profondeur. Jamais tout saturé. Comparer côte à côte avec un plan intérieur avant de valider.
- Étude d'une référence : regarder beaucoup de fenêtres de 2 à 3 s, image par image à 8-10 i/s, avec une carte de différence, avant de conclure. Les petits mouvements ne se voient qu'ainsi.
- Kit ReachMora : on y pioche (matières, costumes), on garde notre moteur.

## 7. Revues

Les revues de script et de vidéo des shorts cartoon vont à Codex, pas à un agent Opus. Chaque prompt Codex commence par lui demander de lire `~/.claude/skills/cartoon-3d-short/SKILL.md` et les références utiles. Codex est lancé sans restriction de sandbox (`--dangerously-bypass-approvals-and-sandbox`), en précisant dans le prompt ce qu'il ne doit pas modifier.
