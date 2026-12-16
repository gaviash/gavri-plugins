# Guide : spot pub en motion design « à la 1600.agency » avec HyperFrames

Veille terminée : 12 films de 1600.agency regardés image par image et écoutés par gpt-6.3-astra (décembre 2026), plus les leçons d'un spot produit de bout en bout (Au Bon Étudiant, 51 s, muet + musique, 6 revues Codex). Descriptions plan par plan : `descriptions/`. Liste des films : `videos.md`. Prompts de revue : `prompts/`.

**Périmètre.** Le gabarit est celui d'un spot muet de 51 s pour une app mobile à deux côtés. Pour un produit à un seul côté, un spot avec voix off ou une app web desktop, voir les variantes (§ 3.1 et § 3.6, § 4.6).

## Non négociables

Ces règles s'appliquent toujours. Tous les autres chiffres du guide sont des **repères de départ** à ajuster au film.

1. Vraies captures du produit et vrais textes de l'app, jamais une maquette inventée ni une image retouchée.
2. Un fil rouge visible, qui naît, se transforme et aboutit au bénéfice (§ 2.3).
3. Chaque carton se lit à vitesse réelle (§ 3.3) : couper des mots plutôt que réduire la taille.
4. Zéro faute, aucune affirmation commerciale inventée, pas de blague uniquement sonore.
5. Toute action dans l'interface se voit en gros plan, avec un texte d'au moins 26 px à l'écran.
6. Aucune voix dans les bruitages ni dans la musique ; son calé à ±2 images.

## Checklist

0. **Cadrage avec le porteur**, avant d'écrire : cible, durée, format (16:9, 9:16), voix off ou muet, app mobile ou desktop, appel final unique.
1. **Fil rouge** (§ 2) : choisir l'objet ou le personnage, écrire sa table des états, associer 2–3 pastilles barrées → cochées.
2. **Script** (§ 3) : remplir la structure minutée, un titre court par plan, compter les mots et vérifier les tenues.
3. **Revue du script** : Codex sol, effort high (`prompts/codex_revue_film.md` adapté). Corriger, puis faire trancher le porteur (signature, prix, marques citées).
4. **Captures réelles** (§ 6.1) : rejouer le parcours dans le produit, un écran par état, au facteur 3.
5. **SPEC.md** : couleurs, polices, tailles, courbes et durées en chiffres (§ 4.2).
6. **Motion design acte par acte** (§ 4) : `check` puis `snapshot` après chaque acte, regarder chaque planche ; donner du jus à chaque élément clé (§ 4.4).
7. **Son** (§ 5) : musique choisie à l'écoute par astra, liste de bruitages calée à ±2 images.
8. **Revues du film** : avant de les lancer, passer la liste du § 7 ; puis Codex high par tiers et sur le film entier, astra medium sur le rendu (image + son).
9. **Rendu** (§ 6.4) et mesure du son : environ −18 LUFS, crête ≤ −1 dBTP.

---

## 1. 1600.agency en bref

Studio français de vidéos SaaS : 35 à 95 s, 16:9, presque toujours une voix off. **Crisp/Hugo est leur seul film sans voix** : modèle pour un spot muet. Trois piliers : un élément qui relie tout, des phrases très courtes découpées en cartons, une interface montrée en action (jamais une capture figée commentée). Leurs défauts à ne pas reproduire : fautes à l'écran, gris trop pâles, libellés illisibles à vitesse réelle, blagues uniquement sonores.

---

## 2. Le fil rouge

**Définition.** Un seul élément visible, présent du problème jusqu'au bouton final, qui change d'état à chaque étape. En muet, il remplace la voix off : chaque changement d'état raconte une étape.

### 2.1 Les cinq familles

| Famille | Principe | Exemples 1600 | Quand |
|---|---|---|---|
| Objet qui se transforme | un même objet change de forme | Crisp : facture demandée → PDF envoyé ; taap.it : lien → page → QR ; Trellis : notification rouge → validée | le produit manipule un objet (document, demande, commande) |
| Personnage | une ou deux personnes qu'on suit | Calendly : Lola ; Gojiberry : le même portrait ; Jewbuzz : Sarah | produit à deux côtés, bénéfice émotionnel |
| Comparaison chiffrée | même décor, chiffre différent | Kolize : 600 €/mois → 29,99 €/mois | argument prix |
| Trio problème → solution | trois défauts reviennent cochés | Atrakt | produit qui corrige plusieurs douleurs |
| Fil sonore | une voix ou un son sous toutes les actions | Jewbuzz : le vocal de Mamie | seulement avec du son |

Deux familles se combinent bien : un objet + le trio barré → coché.

### 2.2 Méthode
1. Lister les objets que le produit manipule **réellement** (visibles dans l'interface).
2. Garder celui qui apparaît dans le plus d'écrans du parcours.
3. Écrire sa **table des états** : étape, état de l'objet, écran où il est, transformation visible.
4. Vérifier qu'il **naît**, se transforme au moins trois fois, et **aboutit au bénéfice**.
5. Écrire 2–3 douleurs en pastilles barrées et fixer l'instant où chacune se retourne (§ 3.4).
6. Prévoir l'écho final : le récap remontre les pastilles cochées, la signature reprend un mot du début.

### 2.3 Validation
- **Image gelée** : à n'importe quelle seconde, on peut dire où en est l'objet.
- **Phrase unique** : l'histoire se raconte en une phrase qui suit l'objet.
- **Muet** : sans son ni petits libellés, on suit encore l'objet.
- **Continuité** : l'objet ne disparaît jamais d'un plan pour réapparaître ailleurs sans trajet visible.

> **Exemple (Au Bon Étudiant)** · l'offre de Clara se détache de son écran (18 s) → traverse et s'emboîte dans la liste de Léa (20 s) → son prix sort et grossit (22 s) → un billet n° 0430 sort du haut de l'écran de Léa (27 s) → il se déchire en deux talons « Léa » et « Clara » (30 s) → les talons se ressoudent sous un tampon « Séance validée » (35 s) → le tampon devient « +150 points » (37 s) → la carte Fnac-Darty choisie s'emboîte dans « Mes cartes » (40 s). Pastilles : Hors budget → 0 à 10 € ; Cherche de vrais cas → Un vrai cas ; Sans rien gagner → Une carte cadeau, qui devient « Des récompenses » au bilan.

---

## 3. L'écriture

### 3.1 La structure (spot muet de 45 à 55 s, testée à 51 s)

| Acte | Temps | Rôle | Contenu type |
|---|---|---|---|
| 1 · Le besoin | 0–7 s | accroche, personnage, concession, conséquence | besoin en 2 mots (pictos en machine à sous) → qui l'a → « Mais… » (aplat) → pastille barrée qui tombe comme un tampon → « Résultat ? » (aplat) → conséquence |
| 2 · L'autre côté | 7–14 s | second personnage ou cause | qui il est → ses pastilles barrées → question pivot (« Et si on les présentait ? ») → contact, flash |
| 3 · La marque | 14–18 s | logo + promesse | logo révélé, métiers ou bénéfices autour en miroir → signature en 2 blocs, tenue ≥ 2 s |
| 4 · La preuve | 18–31 s | le produit en action | vraies captures, une action par plan, titre de 2–3 mots par action, l'objet du fil rouge naît |
| 5 · Le moment clé | 31–37 s | l'usage réel | « Le jour J. », l'action, la validation (le moment fort sonore) |
| 6 · La récompense | 37–42 s | ce que chacun gagne | bénéficiaire nommé, compteur, objet reçu dans le vrai écran |
| 7 · Récap et fin | 42–51 s | écho et appel | pastilles cochées en ligne (2,4 s), puis logo + signature + un seul appel, tenus 4 s |

**Produit à un seul côté** : l'acte 2 devient la **cause** du problème (ce qui coûte, ce qui manque, en pastilles barrées), puis la question pivot (« Et si… ? »). Pas de second personnage inventé. Modèles : Kolize, Atrakt. « Le jour J. » se remplace par le moment où le bénéfice arrive (envoi, paiement, résultat).

La marque arrive entre 10 et 20 s : plus tôt, le problème n'est pas posé ; plus tard (Gojiberry à 34 s), on décroche. Version réseaux 9:16 : mêmes plans, textes et minutage ; seuls les cadrages changent (écrans partagés empilés, pastilles en haut, titres sur deux lignes).

### 3.2 Les procédés de 1600

| Procédé | Exemple 1600 | Mode d'emploi |
|---|---|---|
| Accroche en « vous » | « Vous êtes artisan, restaurateur, commerçant ? » | nommer la cible en 3 noms ; en muet, pictogrammes qui défilent |
| Phrase suspendue | « Cette vidéo nous a seulement coûté… » | couper une phrase sur deux cartons |
| « Mais… » | « Vous avez du savoir-faire. / Mais… » | carton seul, plein cadre, sur un aplat d'une autre couleur |
| « Résultat ? » | Kolize, lemlist, Atrakt | un mot, 0,5–0,6 s, puis la conséquence en clair |
| Trois négations | « Pas de présence en ligne, pas de Gen Z, pas de nouveaux clients » | pastilles de 2–4 mots, 0,4 s d'écart, la dernière un peu en retard |
| Liste à cocher | « Stratégie, texte, hashtags, publication » | noms d'un ou deux mots, la coche reste à l'écran |
| Répétition | « Again / And / again » (Crisp) | un mot par carton, environ 0,3 s chacun |
| Mot seul plein cadre | « Meet », « Try » (Crisp) | pivot de chapitre, 0,4–1 s, très grand |
| Triplet scandé | « C'est simple, c'est pro, c'est fait pour vous » | trois éléments de même longueur au récap |
| Signature à double sens | « On brise la glace. Vous brisez le verre. » | reprendre un mot du début, ou la phrase déjà validée du site du produit |

### 3.3 Rédiger les cartons
1. Une idée par carton : un sujet, un verbe d'action au présent (« Clara propose. »).
2. 3 à 8 mots ; au-delà, deux cartons.
3. Prénoms plutôt que rôles ; le bénéficiaire de chaque gain est nommé (« Clara gagne 150 points. »).
4. Textes réels de l'app pour tout ce qui vient d'elle (messages, boutons, statuts).
5. Un seul mot accentué par carton (aplat blanc, texte de la couleur de marque).
6. Zéro faute ; pas d'humour uniquement sonore ; aucune affirmation commerciale inventée (« Données fictives » en petit sur le carton final si besoin).
7. **Temps de lecture** : environ 3 mots/s ; tenue = 0,5 s + 0,3 s par mot, comptée à partir du dernier mot posé ; la dernière ligne du film tient au moins 2 s. Trop de mots : couper des mots, jamais réduire la taille.

| Mots | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Tenue minimale | 0,8 s | 1,1 s | 1,4 s | 1,7 s | 2,0 s | 2,3 s | 2,6 s | 2,9 s |

Exception : les mots pivots et les rafales du § 3.2 (« Mais… », « Résultat ? », répétition, mot seul plein cadre) gardent leurs durées courtes, car ils se comprennent sans être lus.

### 3.4 Les pastilles barrées → cochées
- 2 à 4 mots, sans verbe conjugué.
- Chaque barrée a sa cochée, à la même place, avec le même pictogramme.
- Une pastille par personnage, dans **son** coin haut ; elles restent visibles pendant la preuve.
- Chacune se retourne au moment exact où l'histoire y répond, en grossissant le temps du retournement.
- Au récap, les trois cochées se rangent en ligne au centre, puis **chacune fait un sursaut à son tour** (0,3 s d'écart), avec un bruitage par sursaut (§ 4.4).
- Le texte du bilan peut élargir celui de la pastille de l'histoire : il résume le bénéfice global (« Une carte cadeau » pendant l'histoire → « Des récompenses » au bilan, par un petit retournement pendant le rangement).

### 3.5 Processus
Table des états → script de 20 à 25 plans (temps, texte, image) → colonne « mots » et vérification des tenues → revue Codex high → coupes → décisions du porteur.

### 3.6 Variante avec voix off
C'est le cas de 11 films sur 12 (`videos.md`), 35 à 95 s.
- La voix raconte. Les cartons reprennent sa phrase découpée en morceaux, chacun posé quand il est prononcé. La voix règle la tenue, le tableau du § 3.3 ne s'applique pas.
- Le fil rouge et la structure restent les mêmes. Les pastilles sont facultatives.
- La musique reste en retrait sous la voix et se coupe sur les mots pivots (§ 5).

---

## 4. Le motion design

### 4.1 Principes
1. **Une action par plan**, qui provoque le plan suivant.
2. **Un seul héros par image** ; le reste est immobile, flou ou absent ; les titres posés ne bougent plus.
3. **L'interface en cinq temps** :
   1. Situer : le téléphone entier, de face, 0,5–1 s.
   2. Isoler : gros plan ×2,2–2,4 sur la zone de l'action, origine au point cliqué ; libellés à 26–32 px ; `clipPath` pour ne garder qu'une ligne.
   3. Agir : le pointeur arrive (0,35–0,45 s), tient 0,13 s sur la cible, appuie ; seul le bouton s'assombrit.
   4. Répondre : nouvel état dans les 2 à 4 images, message réel de l'app, l'ancien état disparaît ; le pointeur disparaît sur la première image du nouvel état.
   5. Revenir : dézoom, ou l'objet part vers l'étape suivante.
4. **L'information sort de l'écran** : la valeur clé quitte la capture et s'affiche en très grand à côté, en partant de son emplacement exact.
5. **Les personnages gardent leur côté** de bout en bout ; deux personnes qui agissent = écran partagé.
6. Jamais d'interface penchée en 3D ; seuls les objets de la marque (billet, carte) peuvent tourner.

### 4.2 Cadence, courbes et durées
**Cadence** = changements de composition (nouveau cadrage, nouvel objet principal, nouvel aplat) par seconde. Repères 1600 : Mercedes 0,26 (trop lent), Jewbuzz 0,47, Crisp 0,58, Atrakt et Trellis 0,65, taap.it 0,66, Kolize 0,67, lemlist 0,73, Gojiberry 0,83. **Viser 0,6 à 0,8**, en alternant **rafales** (accroche, transitions, trajets : 3 changements en 1 s, mots toutes les 0,1–0,2 s) et **tenues** de 2 à 4 s (prix, signature, récompense, carton final).

| Mouvement | Courbe | Durée |
|---|---|---|
| Arrivée | `expo.out` | 0,4–0,7 s |
| Sortie | `power3.in` | 40–50 % de l'arrivée |
| Caméra, gros plan, aplat qui inonde | `power2.inOut` / `power3.inOut` | 0,3–0,45 s |
| Rebond (objets seulement) | `back.out(1.3–1.8)` | 0,2–0,45 s |
| Titre | flou 6–8 px → 0, opacité 0 → 1, sans déplacement | 0,12–0,15 s par mot, 0,06–0,1 s d'écart |
| Appui | échelle 1 → 0,85 → 1 | 0,07 + 0,12 s |

Jamais de rebond sur un texte ni sur une opacité. Flou de mouvement activé sur la racine (`data-motion-blur="on"`).

### 4.3 Transitions
Trois à cinq sortes par film, chacune causée par l'image ; au plus un tiers de coupes franches entre actes ; pas de fondu enchaîné entre deux univers.

| Transition | Construction | Usage |
|---|---|---|
| Aplat qui inonde | `clip-path: inset()` qui balaie en 0,22–0,35 s | mots pivots (« Mais… », « Résultat ? », « Le jour J. ») |
| Coup de fouet | départ flou en 0,25–0,3 s, l'élément suivant arrive flou et se fixe | changement de téléphone, sortie d'acte |
| Objet qui traverse | l'objet quitte un écran et rejoint l'autre sur une trajectoire nette | passage d'un personnage à l'autre |
| Iris depuis le clic | `clip-path: circle()` qui s'ouvre au point cliqué en 0,3 s | ouvrir un nouvel écran |
| Flash au contact | deux objets se touchent, blanc 0,06 s puis résorbé | rencontre → révélation de la marque |
| Objet qui devient un autre | une forme se change en la suivante au même endroit | tampon → points, carte → écran de l'app |

### 4.4 Le jus : appuyer les éléments clés
Un élément clé qui arrive puis reste immobile passe inaperçu. Chaque élément qui porte le message reçoit une **emphase visible et sonore** au moment où il se pose.

- **Quoi** : les objets et valeurs qui portent le message (prix, heure, compteur atteint, badges de confiance, billet ou objet du fil rouge, tampon, objet reçu, pastilles du bilan). **Jamais les titres**, qui restent immobiles une fois posés.
- **Le sursaut** : échelle 1 → 1,08–1,18 en 0,1 s (`power2.out`), puis retour à 1 en 0,3 s (`back.out(3)`) ; pour une pastille, on peut ajouter une petite montée de 10–12 px. Plus l'élément est grand, plus le sursaut est faible (grand chiffre 1,1 ; écran 1,06 ; pastille 1,18 ; tampon 1,15).
- **Quand** : juste après que l'élément est posé (0,03–0,1 s après la fin de son arrivée), jamais pendant sa lecture d'un titre voisin.
- **En série** : plusieurs éléments d'un même groupe sautent **chacun à leur tour**, 0,3 s d'écart, dans le sens de la lecture.
- **Le son** : un bruitage par sursaut (« bloop » court qui monte, environ 0,13 s), calé sur le début du sursaut ; il remplace le pop de pose pour ne pas empiler deux sons.
- **Dosage** : environ un sursaut toutes les 2 à 4 s sur la partie preuve, pas deux éléments voisins qui sautent ensemble sauf s'ils forment un seul groupe (deux badges).

### 4.5 Typographie et composition
- Titres : serif de la marque en italique, 96–150 px ; mots seuls 200–300 px ; texte d'interface reconstruit 32–52 px. Entrée par défaut : flou → net, sans déplacement (§ 4.2). Un ou deux titres forts par film peuvent entrer en machine à sous ou en tampon.
- Le héros occupe au moins 40 % de la hauteur ou de la largeur ; contenu dans 90 % du cadre, texte dans 80 %.
- Coins hauts réservés aux pastilles du fil rouge, place prévue pour leur agrandissement.
- Blocs symétriques réellement centrés : même écart aux deux bords, éléments en miroir.
- Aucun objet de la couleur du fond sans liseré.

### 4.6 Variante app web desktop
- Le navigateur entier n'apparaît que pour situer, moins d'une seconde. Ensuite on isole un panneau, une ligne ou un champ, qui peut occuper toute la largeur (Gojiberry, taap.it).
- Les gros plans sont plus forts (×2,5–3), car le texte d'un écran desktop est plus petit. Le seuil de 26–32 px à l'écran reste le même.
- La donnée clé sort du tableau et s'affiche en grand (lemlist, 33,5–38,6 s).
- Captures : viewport 1440 × 900 au facteur 2, avec la même méthode qu'au § 6.1.

> **Exemple (Au Bon Étudiant)** · aplats blanc (« Mais… », « Le jour J. ») et nuit (« Résultat ? ») ; offre de Clara qui traverse vers Léa ; fiche du service ouverte en iris ; flash au contact des initiales LM / CL ; tampon qui devient « +150 points » ; gros plans ×2,2 sur « Publier » et « Réserver ce créneau », ×2,4 sur la seule ligne de Léa ; messages « 6 créneaux publiés », « Séance acceptée : Léa Martin » ; sursauts sur « 0 à 10 € », « 14:00 », les badges, le billet, le tampon, le compteur à 1 500, « Mes cartes », puis les trois pastilles du bilan l'une après l'autre.

---

## 5. Le son

**Chez 1600** : musique rythmée qui se coupe sur les mots pivots et repart à l'arrivée du produit ; souffle sur chaque déplacement ; impact sourd sur tampons et étiquettes ; « ploc » à l'arrivée du produit ; clic sec sur chaque clic ; tintement sur les validations et le logo.

**Méthode** :
1. **Musique** : 3 à 5 morceaux CC0 / CC BY (Openverse), choisis à l'écoute par astra (`prompts/astra_choix_musique.md`), entrée sur une mesure forte. Bas pendant le problème, creux sur les mots pivots, plus présent dès la marque, fondu sur les 2 dernières secondes.
2. **Bruitages** : une liste unique (temps, son, volume) qui écrit les `<audio>` avec `data-duration`. Vocabulaire : souffle (déplacement), pop (pastille, chiffre, étiquette), sursaut (« bloop » montant, sur chaque emphase), clic (vrai clic), tic (défilement), bruits réels CC0 pour les objets (papier, ciseaux, cartes, tampon), un seul impact fort (le moment clé), une montée puis impact (le logo final).
3. **Calage** : pic à ±2 images de l'action, jamais avant l'image ; recouper les fichiers pour avancer leur pic.
4. **Densité** : un souffle par raccord ; pas trois sons dans la même demi-seconde ; éviter les longs souffles de synthèse (ils sonnent comme une voix).
5. **Mesure** : `ffmpeg -af ebur128=peak=true` ; cible environ −18 LUFS, crête ≤ −1 dBTP.

> **Exemple (Au Bon Étudiant)** · « lounge act » (LoFi Theory, CC BY), entrée à 6,4 s ; volumes 0,24 → creux 0,08 → 0,40 après la marque (gain global ×2 inclus) ; 99 bruitages dans `cues.py` ; mesuré −18,7 LUFS, crête −1,4 dBTP.

---

## 6. Production HyperFrames

### 6.1 Écrans réels
- Rejouer le parcours avec Playwright (`viewport 390×844`, `deviceScaleFactor: 3`), un écran par état ; captures d'éléments pour les gros plans et les objets qui sortent de l'écran.
- États inaccessibles par clic : modifier l'état de démo (`sessionStorage`) en bloquant d'abord la sauvegarde de la page, puis `goto` + `reload`.
- CSS de capture : pas de transitions, `scroll-behavior: auto`, bouton de démo et toasts masqués.
- Sélecteurs exacts (`href$=`, pas `href*=` qui attrape `s10` avec `s1`).
- Contenu à changer pour le spot : modifier le produit puis recapturer, jamais retoucher les images.

### 6.2 Mise en scène
- Téléphone CSS 384 × 800, écran 356 px (facteur K = 356/390 entre px de la maquette et px d'écran), sans encoche.
- Appui : un `div` sombre posé exactement sur le bouton de la capture, allumé 0,05 s.
- Objets du fil rouge reconstruits en HTML à l'identique du produit, pour les déchirer, retourner, faire voler.
- Un calque global monté sur toute la durée pour ce qui traverse les actes (pastilles).
- Compteur : une seule valeur animée qui écrit les chiffres, jamais des bandes indépendantes.
- Objet qui s'emboîte dans un écran qui le contient déjà : cacher l'emplacement jusqu'au contact.

### 6.3 Pièges techniques
- Un `filter` sur un parent (même `blur(0px)` laissé par GSAP) casse la 3D : retourner à plat (`scaleY` 1 → 0, échange des faces, 0 → 1).
- Un conteneur animé crée son propre empilement : `position: absolute` + `z-index` explicite.
- `<audio>` sans `data-duration` = considéré comme long jusqu'à la fin du film.
- Ligature « ff » absente de certaines polices : `font-variant-ligatures: no-common-ligatures`.
- Largeurs de texte : les mesurer une fois et les écrire en dur (une mesure au démarrage peut précéder le chargement des polices).

### 6.4 Boucle et rendu
`check --json` (zéro erreur, recouvrements voulus marqués) → `snapshot --at` à 8–10 images/s sur transitions, clics et mots forts → revue → `render`. Sur le PC joseph seulement : lancer le rendu via `sg render -c "…"` pour utiliser le GPU Iris Xe (environ 1 min pour 51 s).

---

## 7. À vérifier avant chaque revue (défauts relevés presque à chaque fois)

**Fil rouge**
1. Un objet apparaît déjà loin de son origine.
2. Deux exemplaires du même objet visibles ensemble.
3. Dates ou chiffres qui reculent dans l'histoire.
4. Un personnage qui change de côté.

**Écriture**
5. Un titre trop long pour sa tenue.
6. Une récompense sans bénéficiaire nommé.
7. Un message de succès alors que l'écran montre encore l'ancien état.

**Motion**
8. Une action sans gros plan (bouton à 12–16 px dans un téléphone entier).
9. Le pointeur encore devant un bouton après son changement d'état.
10. Un titre caché par un objet en mouvement.
11. Un raccord qui passe par un aplat vide de 2 à 6 images.
12. Un bloc symétrique décentré.
13. Un élément clé posé sans emphase (pas de sursaut, pas de son), ou des sursauts simultanés qui se disputent le regard.

**Son**
14. Un bruitage décalé de plus de 2 images, ou trois sons empilés.

---

## 8. L'exemple complet (PC joseph)
`~/claude-server/au-bon-etudiant/spot/` : `SCRIPT_draft_v3.md` (script final), `VEILLE_1600.md`, `outils/captures.js`, `film/` (projet HyperFrames : `SPEC.md`, `compositions/acte1–7.html`, `pastilles.html`, `assets/commun.css`, `assets/audio/make_sfx.py` et `cues.py`), `reviews/` (revues Codex et astra), `film/renders/` (v1, v2, prod).
