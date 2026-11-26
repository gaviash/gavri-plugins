# Revue technique indépendante — deux shorts « ice »

**5 novembre 2026.** Notre film : `../final.mp4`. Référence : `ref/ref.mp4`. Aucun jugement sur le texte, l’humour ou l’exactitude historique. Les moments sont rapprochés par fonction technique, sans proposer de reproduire les plans de l’autre créateur.

## Diagnostic

**L’écart principal vient de la construction des images et de l’animation à l’intérieur des plans.** La référence dispose de davantage de surfaces qui se répondent : personnages à plusieurs distances, accessoires manipulés, ombres de feuillage ou de gréement, changements d’expression, matières différenciées. Notre film a déjà un moteur de rendu élaboré ; il l’emploie souvent pour photographier frontalement des éléments relativement immobiles.

La priorité serait de mieux cadrer et faire jouer les éléments existants, puis d’enrichir quelques matières et motifs d’ombre. Passer en 1440p, ajouter du grain ou réécrire le moteur aurait un rendement nettement inférieur.

**Aucun défaut bloquant de décodage ou de cadence n’a été constaté.** « Fort » ci-dessous signifie un écart visible qui structure la perception de finition ; « moyen », un défaut local ou répété ; « faible », un raffinement. Une différence de technique n’est pas automatiquement un manque.

## Preuves, méthode et limites

- Métadonnées complètes : [notre fichier](codex_work/our/probe.json), [référence](codex_work/ref/probe.json).
- Premier parcours intégral : **68 + 67 images à 1 image/s**, 540 × 960, planches `codex_work/{our,ref}/sheet_*.jpg`. Les légendes sont au format minute:seconde. Ce premier passage utilise le filtre `fps` de FFmpeg : il sert au repérage, pas à dater une coupe à l’image près.
- Deuxième parcours : **échantillons exacts n = 0, 30, 60…**, PNG 270 × 480 et planches `exact_sheet_*.jpg`. La mesure temporelle parcourt toutes les images décodées, soit **2 038 et 1 995 images**. Les suites ci-dessous sont sélectionnées par numéro d’image, sans interpolation.
- Mouvement : **10 suites de 30 images consécutives chez nous, 12 dans la référence**, toutes à la cadence source de 30 fps ; 660 images au total. Chaque planche se lit de gauche à droite, ligne après ligne ; chaque case porte les secondes et le numéro d’image. Les JPEG individuels de ces suites font 360 × 640.
- Matières/lumière/trait : **9 PNG natifs par film**, sans redimensionnement à l’extraction ; inspection de plusieurs images à leur résolution d’origine et comparaisons à largeur d’affichage égale. [Correspondance des temps chez nous](codex_work/our/moments.json), [dans la référence](codex_work/ref/moments.json).
- Source consultée directement : arborescence des 14 fichiers de `src/videos/ice/` et lecture ciblée, en particulier `story.ts`, `cast.ts`, `toon.ts`, `props.ts`, `world.ts`, les shaders et la chaîne de post-traitement ; `ice_audio.py`, `open/assemble.py`, le générateur de sous-titres du skill. Les commentaires hérités d’autres films ne sont pas pris pour des observations de celui-ci.
- **Audio : mesures du signal et lecture du code, sans écoute perceptive.** Je ne prétends donc pas comparer le timbre, le jeu vocal, la qualité musicale ou reconnaître les SFX de la référence. Ses stems ne sont pas disponibles.
- Le présent rapport et ses preuves sont locaux. Aucun fichier du projet ou du skill n’a été modifié ; aucun média n’a été publié ou transmis à un service d’analyse. Seule la documentation publique de Blender a été consultée pour vérifier la compatibilité de l’hypothèse finale.

**Statuts : O = observé dans les images ; M = mesuré dans les fichiers ; C = confirmé par notre code ; H = hypothèse.** Les temps avec trois décimales issus d’une suite ou d’une coupe vérifiée désignent une image à 30 fps, précision 33,3 ms. Les intervalles plus larges désignent une zone d’observation, pas la durée garantie d’un effet.

**Efforts** : temps d’un développeur/animateur qui connaît ce projet, comprenant réglage et contrôle de quelques images, hors attente d’un rendu intégral. `h` = heure ; `j` = journée de travail. Les estimations ne s’additionnent pas : plusieurs lignes partagent la même intervention.

### Suites réellement examinées

| Notre film : début–dernière image | Ce qui est vérifié | Référence : début–dernière image | Ce qui est vérifié |
|---|---|---|---|
| [02.000–02.967](codex_work/our/motion/seq_02.00.jpg) | Levage, câble, échelle du sujet | [00.300–01.267](codex_work/ref/motion/seq_00.30.jpg) | Bloc tenu, changement de bouche, éclat |
| [06.400–07.367](codex_work/our/motion/seq_06.40.jpg) | Pose fixe, rapprochement continu | [03.900–04.867](codex_work/ref/motion/seq_03.90.jpg) | Journal tenu, rire, clignement, profondeur |
| [10.000–10.967](codex_work/our/motion/seq_10.00.jpg) | Attente sur la glace, neige | [06.100–07.067](codex_work/ref/motion/seq_06.10.jpg) | Coupe à 06.300, mains et expression |
| [13.000–13.967](codex_work/our/motion/seq_13.00.jpg) | Éventage, sueur, pulsation du soleil | [09.500–10.467](codex_work/ref/motion/seq_09.50.jpg) | Coupe à 09.867, hiérarchie de netteté |
| [22.500–23.467](codex_work/our/motion/seq_22.50.jpg) | Réduction du bloc, début de changement d’humeur | [14.300–15.267](codex_work/ref/motion/seq_14.30.jpg) | Coupe à 14.400, bulle, bras qui se lève |
| [33.000–33.967](codex_work/our/motion/seq_33.00.jpg) | Expression puis haussement d’épaules | [24.000–24.967](codex_work/ref/motion/seq_24.00.jpg) | Fonte de plusieurs blocs et extension de flaque |
| [35.800–36.767](codex_work/our/motion/seq_35.80.jpg) | Apparition du manteau et secousse | [28.400–29.367](codex_work/ref/motion/seq_28.40.jpg) | Coupe à 28.467, pose assise, étoiles, clignement |
| [44.000–44.967](codex_work/our/motion/seq_44.00.jpg) | Flèches cycliques, immobilité du corps | [43.500–44.467](codex_work/ref/motion/seq_43.50.jpg) | Déplacement apparent du bateau, voiles, fondu |
| [54.000–54.967](codex_work/our/motion/seq_54.00.jpg) | Déplacement par paliers du pictogramme | [48.200–49.167](codex_work/ref/motion/seq_48.20.jpg) | Trappe, brume, expression, coupe à 48.933 |
| [61.000–61.967](codex_work/our/motion/seq_61.00.jpg) | Coupe à 61.233, montée des piles de pièces | [57.500–58.467](codex_work/ref/motion/seq_57.50.jpg) | Révélation de couleur en surface, flèches |
| — | — | [61.600–62.567](codex_work/ref/motion/seq_61.60.jpg) | Journal en chute, bascule du corps et des jambes |
| — | — | [64.500–65.467](codex_work/ref/motion/seq_64.50.jpg) | Pose tenue, éclat, changement d’échelle, ombres |

Ces suites empêchent notamment de confondre une variation de cadrage avec une marche, un fondu avec une voile transparente, ou un changement de dessin avec une interpolation faciale.

## Mesures

### Encodage et audio

| Propriété | Notre film | Référence | Interprétation |
|---|---:|---:|---|
| Durée vidéo | 67,933 s | 66,500 s | 2 038 / 1 995 images ; différence de durée sans jugement de contenu |
| Durée conteneur | 67,933 s | 66,541 s | La petite différence de fin audio de la référence n’est pas un plan supplémentaire |
| Taille | 26 254 558 octets | 25 904 493 octets | Deux livraisons de taille voisine |
| Raster | 1080 × 1920 | 1440 × 2560 | Référence : ×1,333 par axe, ×1,778 pixels |
| Cadence | 30/1 fps progressif | 30/1 fps progressif | Pas d’avantage de cadence nominale |
| Vidéo | H.264 High, 8 bits, 4:2:0 | AV1 Main, 8 bits, 4:2:0 | Comparer les débits seuls ne compare pas la qualité des codecs |
| Débit vidéo déclaré | 2,831 Mbit/s | 2,976 Mbit/s | Environ 0,0455 / 0,0269 bit par pixel par image ; ratio descriptif seulement |
| Tags couleur | primaires BT.709 ; transfert sRGB ; matrice non déclarée dans le probe | primaires BT.470BG ; transfert BT.709 ; matrice SMPTE170M | Signalisation hétérogène ; ne prouve pas que les couleurs sont mal converties |
| Audio | AAC stéréo, 48 kHz, 252 kbit/s | Opus stéréo, 48 kHz, 134 kbit/s | Débits non directement comparables |
| Niveau intégré | **−14,4 LUFS** | **−13,9 LUFS** | Écart de 0,5 LU, faible |
| LRA | **2,3 LU** | **1,4 LU** | Notre enveloppe de niveau varie davantage ; pas une note de qualité |
| Crête vraie | **−1,8 dBTP** | **−0,9 dBTP** | Notre livraison conserve 0,9 dB de marge supplémentaire |
| Corrélation gauche/droite | **0,747** | **0,988** | La référence est globalement presque mono |
| Énergie side/mid | **−8,38 dB** | **−22,22 dB** | Notre champ stéréo est sensiblement plus large ; vérifier aussi en mono |

Sources : probes, [mesure EBU chez nous](codex_work/our/ebur128.log), [référence](codex_work/ref/ebur128.log), [mesures audio et stems](codex_work/audio_metrics.json). Dans FFmpeg, la ligne de crête du résumé EBU porte le libellé dBFS ; l’option `peak=true` active ici la mesure true peak.

Nos stems mesurent −16,8 LUFS pour la voix, −30,8 pour la musique et −22,8 pour les effets, **avant le gain/limiteur du master**. Les écarts intégrés de −14 et −6 LU correspondent donc effectivement aux objectifs du code. Cela ne mesure pas le masquage instantané d’un mot par un effet.

### Image et mouvement : protocole de lecture des chiffres

Les mesures d’image sont calculées sur les deux films redimensionnés à **270 × 480**, même filtre, RGB décodé. Luma numérique `Y′ = 0,2126 R′ + 0,7152 G′ + 0,0722 B′`, sans prétendre à une mesure photométrique. Saturation = HSV `S`. Une bande commune y = 265…414 est exclue pour limiter l’influence des sous-titres à leurs deux positions différentes. Ce masque exclut aussi de vrais éléments du décor : les chiffres sont **des descripteurs d’image**, pas un classement esthétique.

La variance du Laplacien dépend beaucoup du nombre de traits et de textures. Elle ne mesure ni la MTF d’une caméra virtuelle ni une résolution effective. Le mouvement est décrit par la différence entre images consécutives et par quelques translations estimées ; une caméra qui avance, un personnage qui bouge et un changement d’éclairage ne sont pas séparables avec ce seul indicateur.

| Descripteur, même taille et masque | Notre film | Référence |
|---|---:|---:|
| Y′ moyen, échelle 0–1 | 0,7023 | 0,5589 |
| Saturation HSV moyenne | 0,4100 | 0,4166 |
| Contraste p95−p05 médian | 0,5980 | 0,6346 |
| Gradient Sobel moyen | 0,1919 | 0,2209 |
| Variance moyenne du Laplacien | 0,0206 | 0,0190 |
| Différence luma interimage médiane, hors grandes ruptures | 0,0017 | 0,0078 |
| Fraction médiane changeant de plus de 8/255 par image, même sélection | 0.93 % | 5.18 % |

Notre film est donc **plus clair en moyenne**, avec une saturation moyenne presque identique ; la référence a davantage de gradient moyen et un contraste interpercentile un peu plus grand. Notre Laplacien est légèrement plus élevé : ce résultat interdit de résumer l’écart à « notre image est moins nette ». Une forte arête de boîte peut faire monter ce chiffre plus que de nombreux détails doux.

Le filtre « hors grandes ruptures » conserve les paires avec distance d’histogramme RGB < 0,15 et MAD < 0,06. La variation interimage médiane est environ **4,5 fois plus élevée dans R**, et la fraction de pixels dépassant le seuil vaut environ **5,6 fois** celle de N. Ce sont des écarts de signal, pas un facteur de qualité ni une mesure du seul jeu des personnages. Les mesures de différence restent sensibles aux particules, au mouvement et à la compression. Elles ne donnent pas un nombre de gestes par seconde. Données complètes : [nos 2 038 images](codex_work/our/frame_metrics.csv), [les 1 995 images R](codex_work/ref/frame_metrics.csv).

Le résidu haute fréquence de petits aplats de ciel natifs, après soustraction d’un flou gaussien σ=1 pixel, donne **0,33 niveau/255 chez nous à 07 s** et **0,18 niveau/255 dans la référence à 01 s**. Ce sont deux zones différentes et deux encodages différents : ces valeurs faibles ne soutiennent pas l’idée d’un grain argentique marqué à ajouter chez nous. [Coordonnées et valeurs](codex_work/flat_patches.json). Les autres patches « peau » du fichier croisent des traits : leur écart-type ne doit pas servir à estimer du grain.

### Durées de plans

Chez nous, la bonne horloge est **`EDL`**, pas les anciennes bornes de `SHOTS` : pauses, suppressions et changements de vitesse déplacent les événements. L’EDL contient **17 plages continues d’identité de scène**, moyenne **4,00 s**, auxquelles s’ajoutent des coupes/reprises de cadrage internes, notamment 36,133 ; 39,233 ; 40,967 et 61,233 s. Ne pas annoncer « 17 plans » sans cette réserve.

Les plages longues sont l’atelier **24,900–31,933 (7,033 s)**, le plateau du manteau **31,933–37,600 (5,667 s)** et l’explication **43,067–52,100 (9,033 s)** ; cette dernière contient un déplacement vers le bloc. Notre fonte occupe **19,767–24,900 (5,133 s)**. Les [17 plages et leurs durées exactes](codex_work/our/edl_shots.json) sont conservées.

Dans R, le détecteur a proposé **38 groupes d’événements**, tous revus sur les triplets avant/après. Trois ne sont pas des coupes de cadrage : apparition du calendrier à 45,100, bascule d’éclairage à 45,500 et flash de trappe à 48,300. On retient **35 changements de cadrage/lieu repérés, soit 36 segments**. Le flash de 03,467 accompagne bien un changement de scène et compte une seule fois.

À définition opérationnelle proche, N donne **21 segments** en ajoutant ses quatre reprises internes aux 17 plages EDL : moyenne **3.23 s**, médiane **2.67 s**, étendue **1.20–9.03 s** ; R : moyenne **1.85 s**, médiane **1.67 s**, étendue **0.70–4.00 s**. C’est un relevé de coupes/recadrages identifiés, pas un comptage de chaque accent de zoom : la fin de R comporte encore un rapprochement bref vers 65,3 s, laissé à l’intérieur du dernier segment.

Les valeurs moyennes indiquent une **fréquence de renouvellement des cadrages environ 1,75 fois plus élevée dans R**. Elles ne prouvent pas qu’il faut raccourcir notre film ni qu’un fondu vaut automatiquement deux plans. [Bornes et statistiques](codex_work/shot_comparison.json), [planches de vérification](codex_work/ref/cuts/sheet_00.jpg).

<details><summary>Relevé des limites de R, en secondes et images de sortie</summary>

| R : début | Durée jusqu’à prochaine limite |
|---:|---:|
| 0.000 s (f0) | 1.533 s |
| 1.533 s (f46) | 1.933 s |
| 3.467 s (f104) | 1.600 s |
| 5.067 s (f152) | 1.233 s |
| 6.300 s (f189) | 1.600 s |
| 7.900 s (f237) | 1.967 s |
| 9.867 s (f296) | 2.200 s |
| 12.067 s (f362) | 2.333 s |
| 14.400 s (f432) | 2.300 s |
| 16.700 s (f501) | 1.500 s |
| 18.200 s (f546) | 0.700 s |
| 18.900 s (f567) | 1.400 s |
| 20.300 s (f609) | 0.933 s |
| 21.233 s (f637) | 1.267 s |
| 22.500 s (f675) | 1.367 s |
| 23.867 s (f716) | 2.800 s |
| 26.667 s (f800) | 1.800 s |
| 28.467 s (f854) | 2.033 s |
| 30.500 s (f915) | 1.300 s |
| 31.800 s (f954) | 2.733 s |
| 34.533 s (f1036) | 0.800 s |
| 35.333 s (f1060) | 1.967 s |
| 37.300 s (f1119) | 1.700 s |
| 39.000 s (f1170) | 1.000 s |
| 40.000 s (f1200) | 1.167 s |
| 41.167 s (f1235) | 1.600 s |
| 42.767 s (f1283) | 3.133 s |
| 45.900 s (f1377) | 1.767 s |
| 47.667 s (f1430) | 1.267 s |
| 48.933 s (f1468) | 1.633 s |
| 50.567 s (f1517) | 1.300 s |
| 51.867 s (f1556) | 4.000 s |
| 55.867 s (f1676) | 2.867 s |
| 58.733 s (f1762) | 2.533 s |
| 61.267 s (f1838) | 2.567 s |
| 63.833 s (f1915) | 2.667 s |

</details>

## Différences par catégorie

Les chemins courts ci-dessous sont relatifs à **`/home/gavriel/remotion-shorts/src/videos/ice/`**, sauf mention explicite. Les solutions sont des interventions proposées, **aucune n’a été exécutée**. Un « manque » désigne le mécanisme visible absent ou sous-employé, pas une obligation d’adopter la composition de la référence.

### 1. Rendu, résolution et stabilité

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| R1 — M/O ; N 07,000, R 07,000 | Plus de pixels natifs dans R, mais les contours de notre visage restent nets. Le gain porte surtout sur petits détails et traits du décor. À taille égale, ce n’est pas l’écart dominant. | Faible | Garder 1080p conformément au choix du projet. Si une livraison 1440p est demandée : `ice-short/render.sh`, échelle exacte 4/3 ; paramètres en pixels déjà normalisés dans `ink.ts` et `lensblur.ts`. 0,5 h + coût de rendu. |
| R2 — O/C ; N 01,200–04,033, R 01,900–02,900 et 43,500–44,200 | Notre bateau montre localement des coutures/dents sombres sur la bande claire de coque ; R a aussi des contours irréguliers, mais ses volumes de voile restent plus modelés. Risque chez nous : arêtes de géométries superposées amplifiées par l’encre. | Moyen | `props.ts:brig()/hullGeo()` : séparer proprement les bandes ou ajuster leur chevauchement ; contrôler `InkPass` avant d’épaissir le trait. 2–4 h. Le z-fighting est une **H**, pas un diagnostic prouvé sans rendu de profondeur. |
| R3 — O/M ; N 06,400–07,367, R 06,300–07,067 | Les deux ont un dessin de personnage propre. Notre différence de niveau ne vient pas d’un flou général du raster. | Faible, avantage partagé | Conserver `Pool`, ses résolutions par distance et l’ordre encre→DOF. Aucun remplacement nécessaire. 0 h. |
| R4 — M ; N/R totalité | Même cadence de livraison. Les suites montrent du mouvement sur des images successives ; elles ne démontrent pas que chaque bouche ou chaque main est redessinée 30 fois/s. | Faible | Ne pas acheter de qualité par un passage à 60 fps. Contrôle futur de cadence sur action rapide seulement. 0 h. |
| R5 — M ; N/R totalité | Tags colorimétriques différents ; le réencodage de plateforme de R empêche de déduire sa gestion couleur de production. Aucun « manque de HDR » : les deux fichiers sont 8 bits. | Faible | Harmoniser explicitement conversion et tags de l’export final ; tester deux lecteurs locaux. Vérifier la matrice réelle avant tout `setparams`, qui ne convertit pas les pixels. Chaîne de mux/burn des sous-titres. 1–2 h. |

### 2. Éclairage

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| L1 — O/C ; N 24,900–31,933, R 30,900–34,800 | Notre atelier est globalement chaud, frontal et régulier ; R différencie bois, visage, zone éclairée et parties sous les caisses. Manque : hiérarchie locale d’éclairage. | Fort | `world.ts:SUN_SHOT[9]`, `lights.ts`, puis `props.ts:room()` : orienter la clé un peu plus latéralement, placer un obstacle crédible hors champ ; conserver assez de lumière sur le visage. 2–4 h. |
| L2 — O/C ; N 12,500–15,133 et 19,767–24,900, R 20,000–26,300 | Nos tropiques ont un beau ciel et un sol chaud ; R exploite en plus des couleurs de façades et des bandes d’ombre. Le soleil graphique ne remplace pas cette modulation du décor. | Fort | Replacer dans le champ les surfaces déjà présentes de `Props`/`build.ts`, puis régler `SUN_SHOT[21/5]`. Ne pas commencer par monter la saturation globale. 3–6 h. |
| L3 — O/C ; N 04,033–09,433, R 06,300–07,400 | Les deux visages portent déjà un modelé doux et les torses un gradient. Nous ne sommes pas sur des cartes purement émissives collées devant un décor. | Faible, écart limité | Conserver `cardshade.ts:cardShade()` et les croissants de `toon.ts`. Affiner seulement si l’acteur change de lumière dans un plan. 0–1 h. |
| L4 — O ; N 60,000–62,600, R 43,500–45,500 et 64,000–66,500 | Notre courte séquence dorée a déjà un contraste chaud/froid et des ombres longues ; R laisse cette séparation colorée habiter davantage de surfaces détaillées. Manque : variété des récepteurs, plus que type de lumière. | Moyen | Réemployer le preset `golden` et varier `sunAz/sunEl` par `ShotDef`; ajouter un ou deux récepteurs au plan des pièces. `props.ts`, `story.ts`. 2–4 h. |

### 3. Ombres, projections et motifs lumineux

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| S1 — O/C ; N 13,500 et 26,000, R 20,500 et 65,000 | Chez nous, ombres du bateau/table/décor présentes, mais acteurs principalement ancrés par des blobs. R montre des silhouettes et des ombres qui parcourent le décor, spectaculaires sur les blocs du dernier plan. Manque : silhouette portée de nos acteurs en lumière de jour. | Fort | `lights.ts:actorShadow` vaut `false` en `day/winter`, `true` en `golden`; `Actor` possède déjà un `MeshDepthMaterial` alpha-test. Activer d’abord sur **un** plan, ajuster blob et projection dans `world.ts:update()`. 1–3 h. Une carte proche de l’axe du soleil peut donner une ombre trop mince ; tester, ne pas activer aveuglément partout. |
| S2 — O/C ; N 12,500–15,133, R 20,500 et 64,500–65,467 | Nos palmes sont de larges feuilles pleines ; R projette un réseau fin de folioles sur façades, volets, toiture et sol. Manque : géométrie d’ombre riche. | Fort | `props.ts:palm()` : plusieurs folioles simples ou une silhouette alpha-test dédiée qui projette sans devenir visible. Utiliser la shadow map existante ; pas un nouveau post-effet plein écran. 3–6 h. |
| S3 — O/C ; N 01,200–04,033, R 43,500–44,200 | Nos voiles ont déjà quelques ombres de gréement, visibles en natif. R ajoute courbure, plis et grandes ombres d’une voile sur une autre. Manque : profondeur entre surfaces et variation du tissu. | Moyen | `props.ts:sailGeo()/brig()` : augmenter légèrement le ventre des voiles et leur espacement utile à l’ombre ; texture de coutures/plis. 3–6 h. |
| S4 — O ; N 24,900–31,933 et 31,933–37,600, R 28,467–30,500 | R compose une zone lumineuse inclinée depuis une fenêtre et ses petits motifs au sol ; N a des ombres de table, mais son plateau jaune utilise un motif graphique fixe. Une forme claire peinte n’est pas une lumière projetée. | Moyen | Pour l’atelier, ajouter fenêtre/cadre ou masque d’ombre dans `props.ts:room()` ; pour le plateau explicatif, assumer le fond graphique ou faire un vrai gobo sur un plan receveur. 2–5 h. Aucun intérêt à simuler du volumétrique physique complet. |
| S5 — O/H ; N 02,000–02,967 et 61,233–61,967, R 48,200–48,800 et 64,500–65,467 | Nos objets et leurs ombres évoluent ensemble ; R présente aussi des projections cohérentes. Les captures ne prouvent pas que toutes les ombres de R sont recalculées dynamiquement plutôt que partiellement peintes/compositées. | Faible | Garder la shadow map 4096 déjà en place ; vérifier une silhouette qui change de pose avant de conclure à un défaut du moteur. `world.ts`/`props.ts:pose()`. 0,5–1 h de test, pas de réécriture. |

### 4. Matières et textures

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| T1 — O/C ; N 26,000, 41,500 et 57,333–60,000, R 24,000 et 49,500 | Notre glace est un pavé aux angles droits, avec la même texture de fissures répétée. R varie les angles arrondis/ébréchés, les taches et les facettes lumineuses. Manque très visible dans les empilements. | Fort | `props.ts:iceBlock()/iceTex()` : chanfrein simple de géométrie, 3 variantes déterministes de texture, rotation/offset UV par bloc. Réutiliser `ctex()`/`rng()`. 4–8 h ; pas besoin de transparence ou de réfraction. |
| T2 — O/C ; N 22,500–23,467, R 24,000–25,800 | Notre bloc conserve une silhouette de boîte pendant sa réduction ; R donne davantage l’impression de matière qui perd ses bords et son volume. | Moyen | `Props.pose()` : petit morph des sommets hauts et des arêtes, puis abaissement du centre ; maintenir la base au contact du quai. 3–5 h. |
| T3 — O/C ; N 26,000, R 33,000 | Nos pierres de mur sont très grandes et ponctuées de points clairs ; R distingue lames de bois verticales, caisse diagonale, bac et petites fixations. Manque : échelle et orientation propres à chaque matière. | Moyen | `props.ts` matériaux de `room(WORK)` : utiliser `planksHD()` déjà installé pour une partie du décor, ajuster répétition UV de `stoneHD()` pour le reste. 1–3 h. [Comparaison](codex_work/compare_1.jpg). |
| T4 — O/C ; N 13,500 et 26,000, R 20,500 | Notre bois est déjà texturé, avec joints, veines et clous. R emploie surtout des lames plus fines et plus nombreuses dans le plan large. Ce n’est pas une absence de texture chez nous. | Moyen | `props.ts:ground()` et répétition de `planksHD()` : réduire la largeur apparente des lames sur le quai, sans charger l’image d’un bruit fin. 0,5–2 h. |
| T5 — O/C ; N 02,000, R 43,500–44,200 | Nos voiles sont presque unies, hors éclairage et quelques diagonales ; R montre trame/plis/coutures qui épousent leur volume. | Moyen | Donner au matériau `canvas` de `brig()` une texture procédurale sobre ; distinguer plis dessinés et arêtes à encrer. 2–4 h. |
| T6 — O/C ; N 36,133–37,467, R 31,000–34,800 et 59,000–60,500 | Le manteau, l’écorce et la paille chez nous restent très géométriques ; R rend plus distincts les volumes de sciure, les parois et les petites inclusions de son insert agrandi. | Moyen | `coatTex()`, matériaux `barkM/hayM/sdM` de `Props` : petites bandes directionnelles et variation de bords ; conserver des aplats lisibles au lieu d’un bruit uniforme. 3–6 h. |

### 5. Encrage

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| I1 — O/C ; N 07,000, R 07,000 | Couleur très sombre violacée, contour épais et modulation de l’épaisseur : proximité élevée. Il manque surtout des détails internes de tenue, pas un nouveau contour de personnage. | Faible | Préserver `toon.ts:Pen`, `thickAngle()`, `bodyFront()` ; garder l’encre du personnage séparée du post monde. 0 h. |
| I2 — O/C ; N 41,500, R 49,500 | Notre pavage régulier de cubes crée de longues lignes noires rigides ; R fractionne les lignes par angles adoucis, petits écarts et silhouette irrégulière. | Moyen | Corriger d’abord la géométrie et la variation des blocs (`iceBlock`), puis ajuster `InkPass.creaseScale` si nécessaire. Baisser tout le contour masquerait aussi les éléments utiles. Inclus dans T1, +1 h. |
| I3 — O/H ; N 13,500 et 26,000, R 20,500 | R a plus de traits fins internes sur palmes, fenêtres et matériaux ; N concentre le détail sur les limites des objets. Technique exacte de R inconnue : traits peints, géométriques ou Line Art. | Moyen | Ajouter les traits utiles aux textures `paint.ts` et aux objets `props.ts`; réserver `ink.ts` aux silhouettes et cassures de volume. 2–5 h par famille de décor. |
| I4 — O/C ; N 07,000 et 26,000, R 07,000 et 10,500 | Dans les deux films, les contours du fond deviennent flous avec le fond. Notre ordre de passes est correct. | Faible, avantage conservé | Ne pas déplacer `InkPass` après `LensBlur` dans `Bridge.tsx`. Aucun changement. |

### 6. Couleurs et étalonnage

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| C1 — O ; N 13,500 et 19,767–24,900, R 20,500–26,300 | Notre palette tropicale associe bleu, miel et brun ; R ajoute rose, jaune, turquoise, vert et volets colorés. C’est surtout la **diversité des albedos** qui augmente, pas nécessairement la saturation moyenne du film. | Fort | Varier quelques couleurs de façades/volets et les montrer dans le champ : `build.ts:house()`, `props.ts`. Ensuite seulement ajuster `LOOK.day.sat`. 2–4 h. |
| C2 — O/C ; N 31,933–52,100, R 52,000–60,500 | Notre longue zone explicative est dominée par le jaune/orange ; R conserve plusieurs oppositions de teintes entre fond, glace, flèches et insert. Manque : séparation des éléments par couleur sur la durée. | Moyen | Garder les objets, donner au fond du plateau une valeur/teinte moins proche du sol et du manteau (`skyWall`, `stageFloor`) ; contrôler la lisibilité des flèches orange. 1–2 h. |
| C3 — O/C ; N 60,000–62,600, R 64,000–66,500 | Les ombres violettes existent déjà chez nous. R les oppose à un jaune plus soutenu sur un décor plus détaillé ; ce n’est pas une raison d’appliquer son grade partout. | Moyen | Régler lumière et matières avant `grade.ts:GRADES`. Garder une peau claire et ne pas faire dériver le bleu nuit des costumes vers le noir bouché. 1–3 h. |

### 7. Post-traitement : flou, bloom, vignette, grain, aberration

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| P1 — O/C ; N 07,000 et 10,000–10,967, R 07,000 et 10,500 | Notre portrait a un fond flou convaincant, mais le plan de l’étang garde tout net ; R sépare ouvriers et arbres par la profondeur de champ. | Moyen | `story.ts:DOF/dofAt()` : les plans ajoutés 20/21/22/23 tournent à l’horloge **3000+**, après la dernière clé DOF, donc cInf=0. Ajouter une sélection de DOF par id pour ces plans, réutiliser `LensBlur`. 1–3 h. Ce point est confirmé par le code. |
| P2 — O ; N 41,500 et 57,333–60,000, R 39,000–40,500 et 61,600–62,567 | R dispose d’éléments flous **devant** l’action et parfois d’un personnage proche flou à côté d’un autre net ; N emploie surtout le flou de fond. | Fort pour la profondeur | Utiliser les éléments déjà présents ou une entrée `FOREGROUND` pertinente et la focalisation existante. `story.ts:FOREGROUND/DOF`, `world.ts`; ajouter un véritable avant-plan avant d’augmenter `maxCoC`. 2–4 h. |
| P3 — O/C/H ; N 30,000–31,500, R 48,200–48,800 | Notre fumée est dessinée, opaque, proprement détourée ; la brume de R diffuse la lumière et atténue ce qu’elle recouvre. Il ne s’agit pas de mettre du bloom sur toute l’image. | Moyen | Dans `cast.ts:Fx`, garder les puffs opaques pour poussière/charbon ; réserver des cartes douces à la vapeur et un petit émissif local à sa source. Tester l’occlusion de l’encre. 2–4 h. |
| P4 — O/C ; N 33,000 et 61,500, R 28,500 et 65,000 | Les deux montrent un assombrissement périphérique doux. Notre vignette existe déjà, 0,12 jour / 0,20 doré avant modulation spatiale. Son intensité ne constitue pas le déficit principal. | Faible | `grade.ts:vig` seulement après cadrage. 0–0,5 h. Ne pas interpréter les bords sombres de décors de R comme de la vignette pure. |
| P5 — O/M/C ; N 07,000, R 01,000 et 07,000 | Aucun grain fort ni aberration chromatique optique nette démontrés. N a le grain désactivé ; R paraît également très propre dans les aplats. Les franges 4:2:0/compression ne prouvent pas un effet optique. | Faible, rien à ajouter | Laisser `toggles().grain=false` ; ne pas ajouter d’aberration. `Bridge.tsx`, `lensblur.ts`. 0 h. |
| P6 — O/H ; N 33,000–33,967, R 61,600–62,567 | Pas de flou de mouvement général évident ; la chute de R reste lisible par ses poses et trajectoires. La fluidité supérieure ne démontre pas l’emploi d’un motion blur. | Faible | Travailler les poses/espacements avant un rendu multi-échantillons. Notre caméra et nos textures restent déterministes. 0 h de post à ce stade. |

### 8. Caméra : mouvement, focale, axes et profondeur

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| K1 — O/C ; N 04,033–09,433 et 24,900–31,933, R 03,900–04,867, 20,000–23,500 | N avance souvent vers un sujet de face ; R combine angles obliques, diagonales de quai/façades et personnages à plusieurs distances. Manque : parallaxe visible. | Fort | Déplacer latéralement une caméra existante de 0,4–1 m tout en conservant sa cible ; disposer 2–3 éléments à des profondeurs différentes. `story.ts:CAMS/camAt()`, `Props`. 2–4 h pour deux plans. |
| K2 — O/C ; N 01,200–04,033, R 00,300–01,267 | Notre personnage et le bloc sont petits dans le plan de bateau ; R met le bloc tenu au premier niveau de lecture. Notre image établit mieux l’ensemble du navire, mais l’action demande plus d’effort visuel. | Fort | Resserrer le cadrage de `CAMS[1]` sur le levage, réduire le sol vide ; garder au moins un indice de quai/navire. Aucun nouveau plan nécessaire. 1–2 h. |
| K3 — O ; N 31,933–37,600 et 43,067–49,500, R 12,000–16,500 et 39,000–40,500 | N laisse longtemps les acteurs à une échelle assez petite ; R utilise davantage de gros plans de réaction. L’expression fine existe mais se lit mal chez nous. | Fort | Deux inserts ou recadrages francs sur le geste/visage, avec les caméras et dessins existants ; `CAMS[9/10/12]`. 2–4 h, sans toucher à la voix. |
| K4 — O/C ; N 37,600–43,067 et 57,333–60,000, R 48,800–50,800 et 56,000–58,467 | Nos empilements sont vus presque frontalement ; R montre dessus, côté, profondeur de rangées et jonction au sol. | Fort | Trois-quarts léger pour `CAMS[11/14]`, cible sur la jonction isolant/glace, repositionner le compteur dans le plan écran. 2–4 h. [Comparaison](codex_work/compare_2.jpg). |
| K5 — O/C/H ; N 07,000, R 07,000 et 39,000 | N utilise surtout des FOV verticaux de 40–46°, avec 56/62° sur quelques plans larges ; R présente des perspectives plus variées. Une focale en millimètres de R est **indéductible sans taille de capteur**. | Moyen | Varier distance et FOV ensemble pour choisir compression/présence, pas seulement zoomer. `story.ts:CAMS`. 1–3 h. Ne pas publier de « référence à 35 mm » non mesuré. |
| K6 — O/C ; N 06,400–07,367 et 44,000–44,967, R 24,000–24,967 et 64,500–65,467 | Les deux ont des poses tenues et de légers changements d’échelle. Chez nous, la poussée continue remplace parfois un changement d’action. R ne bouge donc pas systématiquement mieux : elle alterne plus de types d’événements. | Moyen | Réduire `pushK` pendant la lecture d’un schéma ; réserver un mouvement plus marqué au passage vers l’objet suivant. `CAMS[12]`, `run()/glide()`. 1–2 h. |

### 9. Montage et transitions

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| E1 — O/M/C ; N 24,900–31,933 et 43,067–52,100, R 20,000–30,500 et 48,000–60,500 | Chez nous, les plages longues changent surtout par texte/objets ; R change plus souvent d’échelle, de surface montrée et d’axe. Le problème est la faible fréquence d’événements visuels, pas seulement le nombre brut de coupes. | Fort | Ajouter deux cadrages internes dans `CAMS`, sur des moments déjà temporisés ; conserver `EDL` et les temps audio si possible. 2–5 h. |
| E2 — O/C ; N autour de 24,900 ; 37,600 ; 43,067 ; 57,333 ; 62,600, R 44,300–45,500 | N emploie des fondus de 8 images aux changements de lieu ; R réserve notamment un fondu long au passage de lumière en mer. Les fondus de N créent parfois un chevauchement de deux tableaux sans lien spatial. | Moyen | Dans `story.ts:FADE_IN/layersAt()`, garder les fondus utiles et essayer une coupe franche là où des silhouettes se superposent. 0,5–1,5 h. R utilise aussi des coupes franches, ce n’est pas une règle d’interdiction du fondu. |
| E3 — O/C ; N 36,100–36,300, R 48,267–48,400 | Notre apparition du manteau est franche, accompagnée d’une secousse ; R accompagne l’ouverture par brume/éclaircissement. Les deux effets sont techniquement valides ; le nôtre ne manque pas de « transition » par défaut. | Faible | Conserver le contraste d’apparition, affiner la réaction du personnage plutôt que multiplier les flashes. `Props.pose()` et `cast.ts case 10`. 1–2 h pour le jeu, 0 h de transition. |
| E4 — C/O ; N 33,000–36,767, R 14,300–15,267 | Notre EDL change parfois très vite de vitesse de l’horloge visuelle : ralentissements puis segments 2–4 images rapides. Cela peut rendre le geste inégal alors que la caméra est calculée continûment. R montre aussi des changements dessinés rapides, mais des actions préparées plus nettement. | Moyen | Vérifier le geste en **images de sortie**, puis déplacer ses clés dans `cast.ts` ou lisser les vitesses EDL autour de l’action seulement. Ne pas régler en secondes de l’ancienne histoire. 2–4 h. |

### 10. Animation des personnages

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| A1 — O/C ; N 06,400–07,367 ; 25,000–28,000, R 03,900–04,867 ; 14,900–15,267 | Chez nous, mains sur les hanches ou bras pendants restent longtemps identiques ; R varie une main tenant un objet, un bras qui désigne, une ouverture/fermeture de bouche. Manque : actions locales lisibles. | Fort | Réutiliser `pose/poseK/tilt/headTilt/wave` dans `cast.ts:stage()` et `toon.ts:bodyFront()`. Deux ou trois gestes choisis, préparés, avec maintien et retour. 3–6 h. |
| A2 — O/C ; N 35,800–36,767, R 14,900–15,267 et 61,600–62,567 | Notre manteau apparaît alors que le personnage réagit peu ; R sépare davantage préparation, action d’un accessoire et réaction corporelle. Manque : anticipation et retombée du geste. | Fort | Sur un geste existant : 4–6 images de recul/tilt, 6–10 d’action, 8–12 de récupération en **sortie** ; poseK continu. `cast.ts case 10`, pas une simulation. 2–4 h. |
| A3 — O/C ; N 33,000–33,967 et 44,000–44,967, R 28,767–29,367 et 64,500–65,467 | N dispose de clignements mais le corps en attente est quasi fixe ; R tient également des poses, avec clignements et petits événements comme les étoiles/l’éclat. Pas de preuve d’un cycle de respiration sophistiqué dans R. | Moyen | Ajouter un léger déplacement du haut du corps, pieds fixes, seulement sur les attentes longues ; utiliser les rotations/points de `bodyFront`, pas une mise à l’échelle du personnage entier. 2–4 h. |
| A4 — O/C ; N 22,500–24,500 et 29,000–31,500, R 23,000 et 28,800–29,367 | Notre regard est dirigé, mais la réaction arrive souvent par substitution d’expression ; R ajoute sueur, étoiles, spirales et changements de sourcils, parfois indépendants du bras. Manque : richesse de la transition, pas d’un catalogue d’émotions vide. | Moyen | Le catalogue `Expr` existe déjà. Alimenter `SWAPS` (actuellement vide) pour masquer certains changements par un clignement, décaler regard puis tête puis pose. `cast.ts:lidAt()/stage()`. 1–3 h. |
| A5 — O/C ; N 13,000–13,967, R 14,900–15,267 et 61,600–62,567 | Notre éventage est bien animé, avec sueur ; c’est un exemple réussi de mouvement indépendant de la caméra. En dehors de ce passage, membres et objets interagissent peu. | Moyen, avantage local N | Répliquer **le principe**, pas le geste : mouvement local de la main vers la scie/le carnet/la glace, trajectoire puis retour. `toon.ts:Prop`, `cast.ts cases 9/20`. 3–6 h. |
| A6 — O/C ; N 09,433–12,500, R 09,867–11,500 et 61,600–62,567 | Nos personnages de l’étang restent debout ; R les dote d’objets tenus et la chute tardive déforme les jambes et l’inclinaison. Pas de longue marche comparable permettant de mesurer glissement du pied ou qualité de cycle. | Moyen | Réutiliser `mode:'fall'/'sit'` et `bodySide()` si une action du film en a besoin. Pour une marche future, phase fondée sur la distance réellement parcourue ; aucun « fix de marche » prouvé à appliquer à ce film. 2–5 h pour une interaction locale. |
| A7 — O/C ; N 36,133–36,767 et 61,233–61,967, R 24,000–24,967 et 61,600–62,567 | Peu de squash/stretch **du corps** clairement démontré dans les deux ; R privilégie bascules, changement de pose et déformation des accessoires. N a déjà du pop sur certains objets. | Faible à moyen | Ajouter un petit tassement du torse lors d’un effort uniquement si utile ; tête/bras en suivi. `bodyFront`, pas un squash universel. 2–4 h. |
| A8 — O/C ; N 06,400–07,367, R 00,300–01,267 et 03,900–04,867 | Notre bouche tient une émotion ; R alterne davantage ses dessins de bouche. Aucun lip-sync phonème par phonème n’est établi : le narrateur est hors champ. | Moyen local | Prévoir 2–3 variantes émotionnelles de bouche sur les réactions et les basculer sur des événements de jeu. `toon.ts:FACE/mouth()` et `cast.ts`. 1–3 h. Pas de génération automatique de visèmes demandée. |

### 11. Objets et effets : fumée, particules, eau, chaleur, fonte

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| F1 — O/C ; N 22,500–23,467, R 24,000–25,800 | Notre fonte agit sur un seul bloc par échelle et flaque simple ; R fait évoluer plusieurs volumes à des vitesses différentes et étale une nappe plus irrégulière. | Fort | `Props.pose()` : appliquer des décalages déterministes aux quelques blocs visibles, flaque à contour irrégulier, anneau de rive/éclat ; conserver contact au sol. 4–8 h, partagé avec T2. |
| F2 — O/C ; N 30,000–31,500, R 32,000–33,500 et 48,200–48,800 | Notre poussière de charbon est blanche/crème à l’image malgré le bloc noir ; la vapeur de R est plus douce et localisée. La fumée et la vapeur ne devraient pas partager la même palette. | Moyen | `toon.ts:fxSmoke()` / appel `cast.ts case 9` : paramétrer ou dessiner une variante gris charbon, bords plus sombres, durée brève ; garder une variante claire douce pour vapeur. 1–3 h. |
| F3 — O/C ; N 10,000–10,967 et 63,000–65,500, R 09,500–10,467 | Neige présente des deux côtés ; N a une chute déterministe avec évitement de la lentille. Rien ne prouve un déficit de nombre de particules. | Faible, N déjà équipé | Garder `snow()`. Si besoin, deux tailles/profondeurs plutôt qu’augmenter massivement n. 0–1 h. |
| F4 — O/C ; N 13,000–13,967 et 44,000–44,967, R 23,000 et 53,000–58,467 | N possède sueur et flèches orange animées ; R utilise des filets ondulants et des flèches rouges plus immédiatement séparées du fond. Manque : contraste et caractère du mouvement, pas animation inexistante. | Moyen | `cast.ts:heat()` et `toon.ts:fxArrowGo()` : un nombre réduit d’éléments plus grands, pulsation/phase continue et couleur plus contrastée au plateau. 2–4 h. |
| F5 — O/C ; N 54,000–54,967, R 57,500–58,467 | Le bateau-pictogramme et la ligne N avancent par paliers visibles ; R anime progressivement une zone de couleur sur des objets. N quantifie `ql` à 60 niveaux et des phases de flèche à 8. | Moyen | `cast.ts case 13`, `heat()` : conserver une texture de pictogramme fixe et déplacer le mesh continûment ; ne re-dessiner la ligne que si nécessaire à résolution plus fine. 1–3 h, meilleur rendement qu’une hausse de fps. |
| F6 — O/C ; N 61,233–61,967, R 19,000 et 61,600–62,567 | Nos pièces apparaissent en piles qui grandissent ; R donne des trajectoires individuelles à des accessoires (journal, pièces). Manque : arrivée et contact des objets. | Moyen | `Props.pose()` pour les quelques premières pièces : trajet vertical court, rotation, rebond amorti puis position de pile ; les autres restent instanciées. 2–4 h. |
| F7 — O/C ; N 13,500 et 02,000–02,967, R 43,500–44,200 | Notre eau est déjà texturée et défile, mais le bateau sert surtout d’arrière-plan. R lui donne davantage d’existence par son déplacement apparent et la grande surface d’eau visible. | Moyen | Ajouter un léger roulis/tangage **en distinguant le bateau amarré de celui en mer**, dans `Props.pose()` ; conserver le câble et les points d’attache cohérents. `world.ts:WATER_COL` existe déjà pour l’eau. 2–4 h. |

### 12. Décors : densité, profondeur, accessoires, foule

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| D1 — O/C ; N 13,500, R 20,500 | N cadre bateau, palmier et horizon ; R montre quai, bâtiments colorés, arbres, collines, caisses et plusieurs personnages. Manque : relations entre plans de profondeur. | Fort | Réemployer `house()/prop()/kitClone()` et les constructions déjà en place, mais cadrer le long du quai plutôt que vers le seul bateau. `props.ts` + `story.ts`. 4–8 h. [Comparaison à taille égale](codex_work/compare_0.jpg). |
| D2 — O/C ; N 09,433–12,500 et 19,767–24,900, R 03,900–05,500 et 20,000–22,500 | N a surtout 1–2 acteurs ; R en répartit environ 6–8 dans ces plans, plusieurs partiellement cachés ou flous. Manque : échelle sociale et micro-réactions. | Fort | Ajouter 3–5 figurants via `stage()/person()` et `Pool` existants, avec 2–3 phases de clignement et poses distinctes. Prévoir positions stables, aucun glissement d’entrée. 3–6 h pour deux plans. |
| D3 — O/C ; N 24,900–31,933, R 31,000–34,800 | Notre atelier réduit la scène à table, bloc et sacs ; R dispose caisses, barils, poutres et différents contenants qui occultent partiellement l’action. | Moyen | Placer 2–3 accessoires déjà disponibles dans `Props`, varier leur profondeur et orienter le matériau. Ne pas remplir la zone du geste. 2–4 h. |
| D4 — O/C ; N 37,600–43,067 et 57,333–60,000, R 48,800–50,800 et 56,000–58,467 | Notre stockage ressemble à une façade régulière de cubes ; R expose un volume de stock avec rangées en perspective et parois de cale. | Fort | Réutiliser les blocs existants en plusieurs rangs, faire une vue trois-quarts et montrer une limite de contenant. `Props.pile/room`, `CAMS[14]`. 3–6 h, sans passer à des milliers de meshes. |
| D5 — O/C ; N 31,933–52,100, R 35,000–40,500 et 52,000–60,500 | Notre plateau jaune revient longtemps ; R varie contexte intérieur/extérieur et supports graphiques. Manque technique : variation d’environnement visuel, indépendamment du texte. | Moyen | Garder le plateau pour l’explication pure ; enrichir une autre scène existante ou recadrer ses objets. Ne pas reconstruire tout le film. `CAMS`, `Props`, `skyWall()`. 3–6 h. |

### 13. Design des personnages et variété

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| V1 — O/C ; N 07,000, R 07,000 | Même famille tête souple/torse simple/membres filaires. R possède davantage de détails de costume contrastés ; notre Tudor se lit surtout par chapeau, veste bleue et boutons. | Moyen | Modifier notre tenue avec un détail distinctif original, dans `Outfit`/`bodyFront()`, sans reprendre l’accessoire identitaire de R. 1–3 h. |
| V2 — O/C ; N 10,500 et 60,000, R 20,500 et 39,000–40,500 | Nos quelques acteurs sont majoritairement adultes de même gabarit ; R multiplie tailles, enfants, coiffes, jupes et couleurs de peau dans une même image. | Moyen à fort | Les types `build:'adult'/'stout'/'kid'`, `dress`, coiffes et palettes sont déjà dans `toon.ts`. Les employer pour nos figurants avec des tenues propres au film. 2–4 h, partagé avec D2. |
| V3 — O/C ; N 07,000 et 26,000, R 07,000 et 28,500 | Les deux possèdent asymétrie du visage, dégradé et contour épais ; la référence n’est pas un personnage 3D réaliste. Aucun besoin de remplacer les cartes par un rig volumique. | Faible, proximité élevée | Préserver la carte + CanvasTexture ; investir dans poses et accessoires. 0 h. |
| V4 — O/C ; N 13,000–13,967, R 09,867–11,500 et 17,000–19,500 | R identifie des rôles par accessoires tenus/tenues ; N différencie moins les mains et outils. | Moyen | Étendre au minimum `Prop` de `toon.ts` et les appels `stage()` : une scie maniée et un bloc tenu apporteraient plus qu’une nouvelle collection de têtes. 3–6 h. |

### 14. Sous-titres

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| U1 — O/C ; N 06,400–07,367 et 54,000–54,967, R 06,100–07,067 et 57,500–58,467 | N révèle des groupes courts qui s’accumulent ; R affiche généralement un mot à la fois. Les deux sont blancs, gras, bordés de noir. N donne plus de contexte ; R occupe moins de surface. | Faible à moyen selon cadrage | Conserver le choix de Gavri ; régler `max_chars`/segmentation au besoin. Générateur `~/.claude/skills/cartoon-3d-short/templates/scripts/make_subs.py` (référence seulement, aucune modification faite). 0,5–1 h pour un réglage de sortie. |
| U2 — O/C ; N 07,000 et 26,000, R 07,000 et 28,500 | N centre le texte à y=1470/1920, soit 76,6 % ; R place souvent les mots vers le milieu-bas, variable selon le plan. Chez nous, le texte coupe parfois les mains ou une partie du corps. | Moyen | Introduire des positions **par plage de sortie** dans un générateur local au projet, en réutilisant le script existant ; placer selon le geste, pas selon une imitation de R. Burn final seulement, pas de rerendu 3D. 1–2 h. |
| U3 — O/C ; N 13,500 et 54,000–54,967, R 20,500 et 57,500–58,467 | Notre mot courant est parfois décentré car les futurs mots invisibles réservent leur largeur ; c’est volontaire dans le générateur. La référence recentre le mot isolé. | Faible | Ne changer cette logique que si elle gêne effectivement l’action. Dans notre générateur local, centrer le groupe entier est déjà stable ; pas de correction obligatoire. 0–1 h. |
| U4 — O/C ; N 35,800–36,767, R 48,200–48,800 | Pop de mot chez nous, texte beaucoup plus stable en échelle dans les exemples R. L’effet n’est pas un défaut en soi ; à répétition il ajoute un mouvement qui concurrence le geste. | Faible | Le script fait 118→100 % en 110 ms. Essayer 108→100 % sur un export court avant de généraliser. 0,5 h. Alignement son/mot non certifié à l’oreille dans cette revue. |

### 15. Infographie et diagrammes

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| G1 — O/C ; N 15,133–18,000 et 52,100–57,333, R 14,900–16,500 et 56,000–60,500 | Notre carte couvre le cadre avec trajet animé et compteur ; R emploie des incrustations plus localisées puis des objets montrés en volume. Notre trajet est plus explicite dans l’espace graphique ; son environnement est plus abstrait. | Moyen, avantage N sur le suivi de trajet | Conserver la carte et le compteur, enrichir seulement le mouvement continu et la hiérarchie trait/icône. `mapTex()`, `route()`, `counter()`. 1–3 h. |
| G2 — O/C ; N 44,000–44,967 et 50,000–51,500, R 53,000–58,467 | Nos nombreuses flèches orange entourent le sujet et varient en taille ; R utilise moins de flèches, plus grandes, ondulantes et contrastées. Manque : point d’entrée visuel unique. | Fort pour lisibilité locale | `heat()` : limiter n, augmenter la taille utile, décaler l’apparition en vagues, ralentir les éléments proches du sujet ; garder une phase continue. 2–3 h. |
| G3 — O/C ; N 38,000–43,067, R 58,800–60,500 | N utilise une coupe constructive de cale/maison ; R ajoute une vue agrandie d’une matière. Manque chez nous : un second niveau de détail qui explique visuellement une propriété du matériau. | Moyen | Un insert original sur nos propres matériaux, même caméra et petites formes instanciées, sans nouvelle bibliothèque. `Props` + `CAMS`; utiliser la scie/isolant déjà présents. 4–8 h. Option après les dix priorités. |
| G4 — O/C ; N 57,333–60,000, R 48,800–50,800 et 57,500–58,467 | N garde un compteur très lisible ; R communique davantage par remplissage/couleur/volume des objets. N est plus précis pour lire une valeur ; son mur de cubes exprime moins bien la profondeur. | Moyen, avantage N sur lecture du chiffre | Garder `counter()`, le placer dans le plan écran après la nouvelle caméra trois-quarts ; éviter de réduire le corps du chiffre. 1 h, partagé avec K4/D4. |

### 16. Son : ce que les mesures permettent d’affirmer

| ID / preuve | Comparaison technique et manque chez nous | Gravité | Intervention réalisable / effort |
|---|---|---|---|
| AU1 — M ; N 00–67,933, R 00–66,541 | −14,4 contre −13,9 LUFS : pas de déficit majeur de volume chez nous ; meilleure marge de crête N. | Faible, avantage N sur marge | Garder la cible et le limiteur de `ice_audio.py:limit()`. Ne pas remonter le master pour « rattraper » 0,5 LU. 0 h. |
| AU2 — M/C ; N totalité, R totalité | N est sensiblement plus stéréo ; R est proche du mono. Notre champ large peut mieux spatialiser musique/effets, mais ne prouve pas un meilleur mix au téléphone. | Faible, avantage conditionnel N | `pan()`/`music()`/`sfx()` : vérifier un downmix mono sur des passages chargés, garder la voix centrale. 0,5–1 h d’écoute à faire. |
| AU3 — M/C ; N 00–67,933, R 00–66,541 | Nos stems confirment les rapports intégrés musique −14 LU / SFX −6 LU sous la voix ; aucun rapport équivalent mesurable dans R sans séparation de sources. | Non classable contre R | Conserver la structure `music()/sfx()/duck()` de `ice_audio.py`. L’écoute vérifierait le masquage local, pas une simple nouvelle normalisation. 1 h. |
| AU4 — C/M ; N fonte 22–24,900, apparition 36,133, pièces 61,233–62,600 ; R événements visuels 24–26, 48,200–48,800, 64,500–65,467 | Chez nous, musique écrite en sections, arrêts, reprise, whooshes, gouttes, clinks et ambiance sont confirmés par les stems/code. Dans R, je ne peux certifier à l’oreille ni les instruments, ni le nombre de SFX, ni leur qualité. | Indéterminée | Si le geste change, retimer les cues correspondants dans `ice_audio.py` via `fr()`/temps de sortie. Pour les nouveaux gestes, préférer ajuster un son déjà présent. 1–3 h selon nombre d’événements. |
| AU5 — M/H ; N totalité, R totalité | LRA 2,3 contre 1,4 LU : R est plus constant globalement. Cela n’établit pas une meilleure compression de voix ou une meilleure prosodie. Les deux codecs sont avec pertes ; les timbres ne sont pas jugés ici. | Indéterminée | Aucune régénération de voix recommandée sur cette seule base. Une vraie comparaison vocale exige écoute des deux mix et idéalement des voix seules. 0 h de modification ; écoute non réalisée. |

## Ce qui est déjà meilleur ou suffisamment abouti chez nous

1. **Lecture technique des valeurs et du trajet** : 52,100–60,000 s, compteur clair, trajectoire progressive et valeur maintenue ; la référence utilise surtout la mise en scène de volumes aux moments comparables 48,800–50,800 et 56,000–60,500. Les deux approches ont un intérêt ; inutile d’abandonner notre carte.
2. **Lisibilité générale et propreté du visage** : notre 07,000 s tient très bien la comparaison au 07,000 s de R. Le matériau de carte, le contour et le flou de fond sont déjà au niveau nécessaire. R gagne surtout en jeu et en densité autour de ce visage.
3. **Amplitude stéréo mesurée et marge de crête** : avantage quantifiable, sous réserve de l’écoute mono qui manque ici.
4. **Effets déjà suffisamment animés** : éventage/sueur 13,000–13,967, levage 02,000–02,967, pluie de neige et montée des pièces. Le problème n’est pas une immobilité totale de notre film.
5. **Maîtrise de la chaîne technique** : rendu déterministe, contours floutés avec leur surface, ombres de décor réelles, grain évitable, textes ajoutés à la fin. Ces acquis permettent de gagner en qualité avec des interventions locales.

## Limites et risques restants

La couverture est intégrale à 1 image/s et dense sur 22 secondes choisies ; elle n’équivaut pas à un relevé manuel des 4 033 images en pleine résolution. Aucun inventaire fini ne garantit d’avoir détecté chaque détail fugace. Les différences documentées ci-dessus couvrent toutes les catégories demandées, et l’absence de preuve est signalée au lieu d’être transformée en défaut.

Non vérifiés : écoute perceptive, stems de la référence, scène source de la référence, dimensions physiques de sa caméra, moteur de rendu exact, véritable dynamique de toutes ses ombres. Les estimations de correction restent à valider par des rendus locaux ; déplacer caméra ou lumière peut révéler des cartes vues de biais, des limites de décor, une ombre trop mince ou une occultation de sous-titre.

Écarté volontairement : hausse générale de résolution/cadence, grain, aberration chromatique, nouveau moteur, lip-sync automatique et copie des plans de la référence. Aucun changement de production n’a été appliqué.

## Dix changements au meilleur rapport qualité visible / effort

Classement technique ; préserver durée, narration et composition originale du film. Première passe possible sur les six premiers points sans modifier le montage sonore global.

| Rang | Changement précis | Gain attendu | Où / effort | Vérification nécessaire |
|---:|---|---|---|---|
| **1** | Resserrer le levage et deux plans où l’acteur est trop petit ; réduire le sol et le ciel sans rôle dans l’action | Sujet immédiatement plus présent à l’écran | `story.ts:CAMS[1/9/10]`, **1–3 h** | Première/dernière image et 1 s à 30 fps ; mains/bloc dans le cadre |
| **2** | Montrer le stockage et la cale en trois-quarts | Profondeur, épaisseur des objets, séparation des matériaux | `CAMS[11/14]`, compteur de `cast.ts`, **2–4 h** | Lire le chiffre à petite taille ; voir dessus et côté des blocs |
| **3** | Corriger la DOF des nouveaux plans à horloge 3000+ et détacher l’étang de son fond | Le rendu paraît moins uniforme, sans nouveau shader | `story.ts`, appel DOF de `Bridge.tsx`, **1–3 h** | Sujet net, fond progressivement flou ; pas de perte de scie ou de main |
| **4** | Donner deux vrais gestes au personnage avec anticipation, maintien et récupération | Plus forte impression d’animation pour peu de nouveaux dessins | `cast.ts cases 9/10`, options existantes de `toon.ts`, **3–6 h** | 30 fps en temps de sortie ; geste visible à 270 px de large |
| **5** | Ajouter une silhouette portée d’acteur sur un plan de jour, en utilisant le depth material existant | Ancrage et interaction avec le décor | `lights.ts:actorShadow`, `world.ts`, `blob()`, **1–3 h** | Ombre suit la pose, contact conservé, pas de silhouette de carte rectangulaire |
| **6** | Supprimer les paliers du bateau sur la carte et simplifier les flèches | Fluidité perceptible et lecture plus stable | `cast.ts:case 13/heat()`, **1–3 h** | Pictogramme se déplace à chaque frame utile, tracé cohérent avec sa pointe |
| **7** | Ajouter 3–5 figurants à profondeurs différentes dans deux scènes | Densité, échelle, vie ; large réemploi du système de cartes | `cast.ts:stage()`, `Outfit` existants, **3–6 h** | Aucun glissement, occultations utiles, clignements déphasés ; coût de rendu mesuré |
| **8** | Varier nos blocs de glace : angles adoucis, 3 textures déterministes, UV désynchronisés | Matière beaucoup moins synthétique, surtout en stock | `props.ts:iceBlock/iceTex`, **4–8 h** | Silhouettes, jonctions, fonte et ombres toujours cohérentes |
| **9** | Densifier les ombres de palmes sur une ou deux surfaces visibles | Forte richesse visuelle sans peupler tout le décor | `props.ts:palm()`, ombrage existant, **3–6 h** | Lisibilité du visage et stabilité temporelle des petites ombres |
| **10** | Remettre deux façades colorées et un accessoire flou dans le cadre tropical | Variété de palette et profondeur en réutilisant le décor | `Props`, `build.ts`, `CAMS[5/21]`, **3–6 h** | Sujet reste dominant, pas de motif cachant l’action ; rendu des fondus contrôlé |

Les positions de sous-titres se règlent en parallèle lorsqu’un geste est masqué : **1–2 h et un seul réencodage**, sans toucher au rendu 3D. Elles ne justifient pas à elles seules une refonte graphique.

Pour chaque intervention future, un test utile serait : une image au départ et à l’arrivée, une suite de 30 images autour du geste, puis le passage avec son. Un test unitaire de formule ne peut pas garantir la qualité de la pose ou de l’ombre.

## Hypothèse sur le logiciel de la référence

**Hypothèse la plus plausible : une fabrication 3D stylisée, possiblement Blender avec rendu temps réel/toon, personnages dessinés sur plans ou objets Grease Pencil/cutout, puis montage et sous-titres en compositing. Confiance moyenne sur la famille de pipeline, faible à moyenne sur le nom du logiciel.**

Indices visuels favorables :

- **20,500 s** : ombres détaillées de palmes qui traversent plusieurs façades, volets et toits, avec perspective du quai ; cela favorise une véritable scène 3D ou un compositing 3D préparé.
- **43,500–44,200 s** : voiles bombées, ombres de vergues/voiles sur des surfaces courbes, contour du gréement et déplacement cohérent ; ce n’est pas seulement une image de bateau déplacée sans construction volumique apparente.
- **07,000 et 10,500 s** : dessins de personnages nets sur un fond à profondeur de champ, avec contours de fond floutés ; compatible avec plans dessinés intégrés au rendu 3D.
- **48,200–48,800 s** : ouverture d’une trappe, occlusions, brume et éclaircissement local ; combinaison typique d’animation de meshes et de couches d’effets.
- **61,600–62,567 s** : feuille animée indépendamment, corps et membres déformés en poses ; compatible avec rig 2D/cutout dans un espace 3D.
- **64,500–65,467 s** : silhouettes projetées sur les blocs et ombres colorées, auxquelles se superpose un éclat dessiné.

La documentation officielle décrit bien la génération de traits de géométrie avec [Line Art](https://docs.blender.org/manual/en/4.0/grease_pencil/modifiers/generate/line_art.html) et des matériaux de [traits/remplissages Grease Pencil](https://docs.blender.org/manual/en/latest/grease_pencil/materials/index.html). **Cela vérifie une compatibilité de technique ; ce n’est aucune preuve que le créateur les a employés.**

Autres possibilités crédibles : une scène 3D dans un autre logiciel avec contours et cartes dessinées ; un moteur comme Unity/Three.js avec shaders toon ; un assemblage de rendus 3D et d’animation 2D dans un compositeur. Un montage entièrement 2D pourrait imiter beaucoup d’indices, mais exigerait de construire manuellement davantage de cohérence de projection et de profondeur. Le fichier final ne permet pas de départager proprement ces options.

Les métadonnées de R mentionnent un handler **« ISO Media file produced by Google Inc. »**, AV1 et Opus : elles renseignent la livraison/transcodage, **pas le logiciel d’animation**. À l’inverse, notre conteneur porte explicitement « Made with Remotion 4.0.540 ». Il n’existe pas de signature aussi probante pour R dans les éléments examinés. Je n’attribue donc ni version de Blender, ni moteur exact, ni outil de sous-titrage, ni recours à une génération vidéo par IA.

