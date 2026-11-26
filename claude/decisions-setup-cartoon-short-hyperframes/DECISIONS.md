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

## 3. Voix Fish Audio

- Modèle `s2.1-pro-free`, voix **Ethan** (`536d3a5e000945adb7038665781a4aca`). La clé est dans `~/.config/fish-audio/api_key`, jamais dans le chat ni dans un dépôt.
- Ton par défaut dans tous les modes : conteur très dynamique, avec **beaucoup de jeu d'acteur**. La voix Fish est monotone de base : mettre des tags partout (au début, à chaque tournant de la phrase, avant chaque mot clé) pour vraiment pousser le jeu. Deux ou trois tags par phrase, c'est normal. Emphase forte, grandes variations de hauteur et de tempo, `[emphasis]` dans chaque ligne. Une lecture calme et égale est un échec ; en cas de doute, ajouter des tags. Pas de sanglots ni de cris, et des tags courts (voir plus bas).
- Générer phrase par phrase et proposer 3 prises.
- Les tags longs (« punchy deadpan, absurdly confident ») ralentissent toute la phrase (2,8 mots/s). Un tag court `[dry, amused]` à la vitesse 1.25 donne 3,75 mots/s avec le même ton.
- Les tags « pitch rising / climbing / building » font tenir un mot en haut avant « and » (effet de suspension).
- Fish marque un arrêt sur chaque point. Garder les points voulus, puis raccourcir les pauses intérieures après coup : plus de 0,35 s ramenées à 0,25 s ([films/fridge-short/tighten_pauses.py](films/fridge-short/tighten_pauses.py)).
- Les capitales peuvent déformer un mot (« UGLIEST » devient « eugiliest ») : écrire le mot en minuscules après `[emphasis]`.
- Hook : la voix doit frapper autant que le texte, avec un changement de ton net au milieu de la phrase. Proposer plusieurs essais du hook seul (fort puis incrédule, chuchoté puis coup fort) avant de l'insérer dans la prise.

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
