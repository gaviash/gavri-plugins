# Guide studio : films HyperFrames de qualité client

À lire **en entier** avant d'écrire les pistes d'un film (lancement, promo, spot 1600, explainer), puis de nouveau avant le premier rendu. Le skill HyperFrames y renvoie (bloc « Studio standard »). Ce que la personne demande explicitement l'emporte toujours sur ce guide.

Né du film « GPT-6.3 Astra · From thought to reality » (2026-12-20, `~/claude-server/astra-launch-film/` : sources, journal, revues). Il grandit à chaque film (§ 11).

## 1. Niveau d'exigence par défaut

| Étape | Qui décide | Ensuite |
|---|---|---|
| Étude de référence | moi (sources du PC, sinon recherche, sinon demander) | jamais sautée |
| Trois pistes (`story.md`) | la personne choisit | |
| Script | la personne valide | **autonomie totale jusqu'au fichier livré** |

- Après la validation du script : aucune demande de validation, prendre les heures nécessaires (2 h et plus), ne jamais s'arrêter à la première version correcte.
- Chaque plan a une action visuelle qui en cause une autre. Pas de diaporama, pas de texte seul sur fond.
- Les transitions racontent : un objet devient le monde suivant, match cuts, morphs, zoom à travers, caméra continue. 3 à 5 sortes par film, aucun fondu enchaîné entre deux mondes.
- Motion design dense et poli : transformations visuelles, interfaces qui travaillent vraiment, typographie soignée, un porteur que l'œil suit (un objet, une lumière, un point) d'un bout à l'autre.
- Le son est conçu avec l'image dès le premier montage.
- Honnêteté : aucune capacité inventée présentée comme réelle ; chiffres et démos marqués « illustrative » ou « example » ; mention « non officiel » si la marque n'est pas cliente.

## 2. Étude de référence (obligatoire)

1. **Chercher sur le PC d'abord** : `gavri-plugins/claude/references/` (spots-1600 et les suivants), les dossiers `references/` des projets dans `~/claude-server/`.
2. **Sinon trouver et télécharger** : vidéos de la marque et des meilleurs du genre (Apple, OpenAI, Linear, Vercel, Stripe, 1600.agency…), articles « making of ».
3. **Regarder moi-même** (c'est moi qui construis) :
   - `yt-dlp -f "bv*[height<=1080]+ba/b"` ;
   - planches horodatées à 2 i/s pour la vue d'ensemble, puis 8-10 i/s sur les passages rapides, arrêts sur image de part et d'autre des coupes ;
   - **transcription** : sous-titres YouTube (`yt-dlp --write-auto-subs --sub-format vtt --skip-download`), sinon whisper (`npx hyperframes transcribe --model small` ou whisper.cpp).
4. **Astra en second regard** : il regarde et écoute (extraits WAV) et écrit une analyse chiffrée (plans, palette, typo, rythme, BPM, son, techniques réutilisables). Modèle : `spots-1600/prompts/`.
5. **Rien de pertinent trouvé** : demander des références à la personne. Ne pas démarrer sans.
6. Pages lourdes en images (decks, sites) : les capturer avec Playwright et les lire en images.

## 3. Quel outil pour quoi

HyperFrames est un vrai outil de motion design et de montage, pas seulement d'assemblage : le pousser à son maximum (blocs du registre, transitions, masques et `clip-path`, canvas et WebGL, three.js, shaders, flou de mouvement, typographie cinétique, `fitTextFontSize`). Tout le reste l'alimente quand le film y gagne.

| Besoin | Outil | Remarque |
|---|---|---|
| Motion design, interfaces, typo, transitions, montage | HyperFrames (HTML, GSAP, canvas) | couche principale |
| Objet ou décor qui doit faire réel (~80 % de la 3D) | **Blender** (EEVEE sur GPU, piloté en Python, `blender -b`) | scène procédurale + textures CC0 ; skill : objet seul `blender-agent-studio`, scène `scenario-blender-expert` |
| Petite 3D simple ou pilotée par la timeline | three.js dans HyperFrames | rendu pur fonction du temps |
| Génératif (particules, réseaux, champs) | canvas 2D ou WebGL dans HyperFrames | graine fixe, `render(t)` pur |
| Compositing, effets image, raccords, mesures | Python : NumPy, OpenCV, Pillow, SciPy | venv du projet via `uv` |
| Encodage, mixage, mastering, contrôles | FFmpeg / ffprobe | loudnorm en deux passes |
| Son conçu (whoosh, impacts, clics, montées) | Python (NumPy, SciPy, soundfile) | Astra valide à l'écoute |
| Musique, bruitages, textures | voir `media-use` (sources de la personne), Scott Buckley (CC BY 4.0, cinéma), Poly Haven (CC0) | crédits dans le README |
| Captures de pages, decks | Playwright | `require` depuis `/home/joseph` |

**Blender vers HyperFrames : choisir.**

| Cas | Méthode |
|---|---|
| Plan cinématographique (caméra, lumière qui change, flou de profondeur) | **plaque vidéo pré-rendue** : séquence PNG → compositing Python → MP4 joué par `<video>` |
| Éléments à recombiner (traits, argile, matières, ombres) | **passes séparées** (même caméra), PNG avec alpha si besoin, mélangées en Python |
| Objet que HyperFrames doit animer ou que l'interface pilote | **GLB avec textures et lumière bakées** chargé dans three.js |
| Image fixe pour une carte ou une vignette | still Blender (fond transparent + ombre de contact ajoutée en Python) |

## 4. Recettes éprouvées

- **Passes de rendu** : traits Freestyle (surfaces blanches, fond transparent ; masque d'encre = alpha × (1 − luminance)), argile (override de matériau, studio gris neutre, HDRI débranché), final. Assemblage avec balayages : l'argile ne se révèle que dans la silhouette (alpha de la passe traits), le décor arrive en fondu.
- **Raccord au pixel entre outils** : la dernière image d'une scène HyperFrames = la première image Blender (même caméra, même pose). Le vérifier par différence d'images (écart max ≤ 1).
- **Projection 3D → 2D** : `world_to_camera_view` pour placer annotations, cônes de lumière, points de raccord, coins d'une feuille suivis image par image.
- **Corriger sans tout re-rendre** :
  - animer la focale plutôt que la trajectoire de caméra (sinon les poignées Bézier changent les passes déjà rendues) ;
  - re-projeter une texture en post-production (homographie OpenCV sur les 4 coins) ;
  - compresser les hautes lumières en post (épaule douce) plutôt que relancer.
- **Lumière qui ne s'allume pas** : un objet émissif qui enveloppe la lampe bloque sa lumière → `visible_shadow = False` sur l'ampoule.
- **Reflets premium** : HDRI de studio neutre (ex. `studio_small_09`) ; un HDRI encombré donne un métal « froissé ».
- **Animations HyperFrames et rendu dans le désordre** : les workers calculent les images hors ordre. Tout ce qui passe par une variable intermédiaire (`onUpdate` d'un proxy) doit être recalculé depuis `tl.time()` à chaque seek (liste de « drivers » appliquée par `tl.eventCallback("onUpdate")`).
- **Mesures de texte** : au canvas (`measureText`), jamais `getBoundingClientRect` avant la mise en page.
- **Vidéo dans une scène** : `-g 30 -keyint_min 30` à l'encodage (seek rapide) ; `data-playback-rate` pour caler une durée.
- **Sons** : un bruitage tombe sur la première image du geste (pression, contact) ; un creux musical de 3-4 dB juste avant un temps fort met le geste en valeur.

## 5. Robustesse et temps de calcul

- **Tout calcul long** (rendu Blender, rendu HyperFrames, revue Codex) se lance avec `systemd-run --user --unit=<nom> --collect sg render -c "<script>"`. `nohup`, `&` et `setsid` meurent à l'arrêt de session.
- **Scripts reprenables** : ils repartent de la première image manquante.
- **Mesurer avant de lancer** : 3 images en pleine résolution, comparer 64/32/24/16 échantillons au zoom, prendre le plus bas sans différence visible. Le GPU peut être partagé avec d'autres sessions : compter 15-30 s/image EEVEE 1080p à 24 échantillons sur ce PC.
- **4 images clés** (début, milieu, temps fort, fin) en pleine résolution et contrôlées (§ 8) avant tout rendu de plus de 20 min.
- Vérifier que le rendu tourne sur le GPU : groupe `render` présent, `gpu.platform.renderer_get()` = Iris Xe, sinon `sg render -c`.
- Garder une sauvegarde des images avant de les re-rendre.

## 6. Son

- Musique : une seule prise continue, choisie **à l'écoute par Astra** parmi 5 à 7 candidats ; il donne l'entrée exacte pour que le temps fort tombe sur le sommet du film, le BPM et les premiers temps en temps film.
- Bruitages : feuille de repères en secondes film (`sound.py`), peu nombreux, chacun causé par un geste, aucune voix. Après chaque modification de timing, recaler les repères.
- Mastering : −16 LUFS, crête ≤ −1,5 dBTP, durée exacte (`asetpts=N/SR/TB`, `-t`).

## 7. Boucle de revues

1. Rendu brouillon (30 i/s, `-q draft`) dès que le film est monté, plaque 3D provisoire acceptée.
2. **Moi** : planches à 4 i/s du film entier, arrêts aux coupes, liste P0/P1/P2 horodatée.
3. **Astra** (`gpt-6.3-astra`, medium) : regarde et écoute, synchro son/image, défauts image par image.
4. **Sol** (`gpt-6.2-sol`, high) : direction artistique, histoire lisible par un inconnu, honnêteté.
5. Prompts : contexte, fichiers à lire (STORYBOARD, ART_DIRECTION, analyse de référence, journal), format `t=… · où · problème → changement`, **verdict obligatoire « PRÊT À LIVRER » ou « À CORRIGER »**, et au tour suivant vérification point par point des notes précédentes.
6. Corriger P0 puis P1 utiles, re-rendre, recommencer jusqu'au verdict « prêt » ou jusqu'à ce que les points restants coûtent un re-rendu complet (les nommer alors dans la note de livraison).
7. Codex en arrière-plan : `systemd-run --user ... codex exec ... - < prompt > log`, toujours `--dangerously-bypass-approvals-and-sandbox`.

## 8. Contrôles chiffrés

| Contrôle | Commande |
|---|---|
| Format, cadence, nombre d'images | `ffprobe -count_frames -show_entries stream=width,height,r_frame_rate,nb_read_frames` |
| Figements | `ffmpeg -i film.mp4 -vf freezedetect=n=0.0008:d=0.35 -f null -` |
| Sonie, crête | `ffmpeg -i film.mp4 -af ebur128=peak=true -f null -` |
| Hautes lumières écrêtées | OpenCV : part de pixels ≥ 250 sur les 3 canaux, médiane d'une zone suivie |
| Raccord entre outils | différence d'images (max ≤ 1) |
| Lisibilité, mise en page | `npx hyperframes check --json`, `snapshot --at …` |
| Lecture | ouvrir le MP4 final et le regarder à 60 i/s en planches |

## 9. Défauts que les revues trouvent toujours

- Une déduction présentée comme une observation (une cote, une température, un « test réussi »).
- Un code affiché qui ne ferait pas ce que l'interface montre.
- Une ligne de texte tenue moins de 0,5 s + 0,3 s par mot ; un statut qui change avant qu'on ait lu.
- Trois éléments accentués en même temps : l'accent doit passer de l'un à l'autre.
- Hautes lumières brûlées au moment fort ; changement de matière ou de luminosité quelques images avant le geste.
- Un objet coupé au bord du cadre au moment où il compte.
- Une sortie de scène par un flash qui ne raccorde ni la taille ni l'angle du plan suivant.
- Images périmées dues au rendu dans le désordre.
- Bruitages trop nombreux, métronomiques, ou masqués par la musique au moment clé.

## 10. Livraison

- Master `final/<Nom>.mp4` (1080p, 60 i/s quand c'est possible, H.264 + AAC) + README, STORYBOARD, ART_DIRECTION, PRODUCTION_LOG, REVIEW.
- Drive : morceaux de 5 Mo + script PowerShell de réassemblage vérifié par SHA-256, et **version téléphone 720p < 5 Mo** en un seul fichier (`scenes/tools/package_delivery.sh` du film Astra).

## 11. Boucle d'amélioration (à chaque film)

À la fin de chaque film, avant de répondre :
1. Écrire les leçons dans le journal ci-dessous : ce qui a marché, ce qui a coûté du temps, ce que les revues ont trouvé.
2. Une leçon qui revient deux fois devient une règle de ce guide.
3. Une leçon qui complète ou contredit le skill HyperFrames y est reportée : modification décrite dans `claude/HYPERFRAMES.md` § 4, appliquée par `apply_local_edits.py` (plugin, copie du dépôt, copie Codex). Ajouter ce qui s'est révélé meilleur, **retirer** ce qui s'est révélé faux. Jamais de nouveau skill.
4. Publier sur la branche `claude` de gavri-plugins.

### Journal des leçons

**2026-12-20 · GPT-6.3 Astra (30 s, Blender + HyperFrames)**
- Marché : un seul porteur (un point de lumière devenu lampe) ; passes Blender assemblées en Python ; raccord au pixel aperçu → 3D ; Astra + Sol en boucle (3 tours) ; focale animée pour recadrer sans casser les passes ; croquis re-projeté par homographie.
- Coûté du temps : vitesse de rendu estimée sur une image à 50 % (×3 en réalité) ; rendus tués trois fois avant `systemd-run` ; passe argile rendue avec l'HDRI visible ; papier brûlé découvert après le rendu complet (deux re-rendus) ; images périmées dues aux proxies GSAP ; recherche musicale bloquée par la limite d'Openverse.
- Revues : « 44 cm » déduit présenté comme observé ; code sans `onChange` ; chronomètre de travail fictif ; saut de luminosité 4 images avant le déclic ; pied coupé au raccord 2D → 3D (non corrigé : re-rendu complet).
