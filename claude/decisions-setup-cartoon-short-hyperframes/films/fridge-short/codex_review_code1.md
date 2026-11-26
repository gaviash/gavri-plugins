# Revue du code avant rendu — lisibilité téléphone et dynamisme

> **Mise à jour après inspection des rendus s5 :** la section « Vérifié sur les planches s5 », ajoutée en fin de document, fait foi pour les constats visuels. Elle corrige explicitement plusieurs conclusions de la première analyse géométrique ci-dessous. Les correctifs restent des propositions non appliquées.

Revue du 9 novembre 2026. **Plans 2 à 22 : tous examinés. Aucun changement appliqué. Aucun rendu Remotion lancé.**

**Verdict : corrections nécessaires avant validation.** Le film contient déjà beaucoup de jeu et d'effets. Ses principaux défauts sont des sujets hors cadre, des réactions cadrées trop tard et des contacts non exécutés. Les priorités sont les plans **3, 8, 9, 12, 16 et 19–22**, puis le minuteur du plan 4 et la réaction du plan 5. Ajouter des particules ne résoudrait pas ces problèmes.

## Sources et méthode

Lus : le skill demandé `~/.claude/skills/cartoon-3d-short/SKILL.md`, DENSITY en entier, STAGING dont « Comedy and acting », `PLAN.md`, `codex_plan.md`, puis `story.ts`, `cast.ts`, `world.ts`, `kitchen.ts`, `Bridge.tsx`, `fridgefx.ts` et les parties utiles de `toon.ts`, `build.ts` et `lensblur.ts`. Ponytail full : réutiliser les décors, effets et poses existants ; proposer des corrections locales.

L'index annoncé dans `voice/words_index.txt` n'existe pas à cet emplacement. L'index présent est **`~/claude-server/fridge-short/words_index.txt`** ; il correspond aux 227 valeurs de `words.ts`. La composition actuelle dure **1964 frames, soit 65,47 s**. Le code compte 22 plans : l'ancien plan 20 est divisé en plans 20 et 21 ; la chute est maintenant le plan 22.

Les lignes citées sont celles des fichiers de `~/remotion-shorts/src/videos/fridge/`. Les intervalles sont `[a,b)`. Les débuts sont à `WF[w]-2`, et les fondus chevauchent les frontières de quatre frames de chaque côté.

**Vérifications effectuées sans rendu :** évaluation de `camAt()` et `stage()` en mémoire, projections avec `THREE.PerspectiveCamera` à **9:16**, transformations des deux frigos et intersections de rayons avec leurs volumes et le mobilier. Les dessins de personnage ont été parcourus avec un contexte de mesure factice pour estimer leur silhouette, sans rasterisation. Textures, éclairage et post-traitement n'ont pas été rendus. Les transparences sont donc des risques visuels à confirmer ; les sorties du champ et les obstacles opaques sont vérifiables géométriquement.

Repère écran : **x = 0…1080, y = 0…1920**, origine en haut à gauche. Diviser par quatre pour une miniature 270×480. Les repères de visage sont approximatifs ; une projection centrale dans l'image ne prouve pas que toute la tête y entre ni qu'elle soit dégagée.

Le `fov` de Three est **vertical**. À distance axiale d : hauteur visible = `2*d*tan(fov/2)` ; largeur = cette hauteur × `9/16`. À 2 m et 44°, la largeur ne vaut que **0,91 m**. Un héros suffisamment grand peut donc être coupé latéralement, et le second frigo entièrement perdu.

Les planches s2, s3 et s4 ont aussi été inspectées. Certaines précèdent les dernières corrections : **elles ne priment pas sur le code actuel**, particulièrement pour les plans 3, 4, 16 et 17. Aucun verdict de fluidité n'est tiré d'images fixes.

Les nouvelles valeurs ci-dessous sont des **propositions non appliquées**. Plusieurs destinations ont été projetées en mémoire ; aucun ensemble de modifications n'a été validé en mouvement. Le plan 19 demande explicitement une reprise des contacts en plus du cadrage.

## Priorités par gravité

| Niveau | Problème | Plans | Conséquence |
|---|---|---|---|
| **P0 — action ou explication perdue** | Rotation autour de la base, fenêtre trop étroite, montant central conservé | 19–22 | Une grande partie du frigo couché passe derrière le mur ; le bricolage final se lit mal. |
| **P0** | Héros hors cadre pendant la poussée puis masqué par le spare ; fiche non déplacée | 19 | Extraction et préparation/contact/réaction ne sont pas montrés complètement. |
| **P0** | Caméra toujours devant le caisson lors de la révélation de la grille | 12 | Grille et étoile HOTTER cachées par le flanc. |
| **P0** | Premier frigo hors champ, puis second freezer hors champ | 8–9 | TOO et BOTH perdent leur comparaison visuelle. |
| **P0** | Le pied ne rejoint pas le beurre | 9, raccords 10–11 | Le splat remplace le contact ; le gag est surtout raconté. |
| **P1 — lecture fortement dégradée** | Caméra intérieure contre le flanc droit | 3 | Visage masqué au début, puis cadre excessivement serré. |
| **P1** | Minuteur proche, coupé à droite et défocalisé ; brume aux pieds | 4 | TEN moins lisible et réaction concurrencée par les effets. |
| **P1** | Retour au héros après DOWN trop tardif | 5 | Réaction hors cadre pendant la négation. |
| **P1** | Effort ou réaction rognés à gauche/droite | 7, 11, 16 | Corps et visage incomplets au moment utile. |
| **P1** | Cadre de scellement trop étroit, reflets désalignés | 20 | Le dernier trou fermé n'est pas identifiable. |
| **P1** | Héros coupé au début et comparaison aux bords | 22 | Fierté et machine affreuse ne se lisent pas ensemble. |
| **P2 — accent / jeu** | Mouvement continu sans changement sur certains mots, pose longue finale | 7, 10, 14, 16, 17, 22 | L'image bouge, mais les mots forts ne produisent pas tous un événement clair. |

P0 signifie ici « indispensable pour comprendre », pas un plantage informatique.

## Corrections communes

### C1 — Recentrer le frigo couché avant de régler les caméras finales — P0

**`world.ts:139–142`, `story.ts:25,28`, `kitchen.ts:187`.** Le groupe Fridge est construit depuis sa base, y local = 0…1,78. À `rotation.z = π/2`, son axe vertical devient x négatif. Avec `position.x = 1.45`, le caisson couvre donc **x = −0,33…1,45** ; son centre réel est **0,56**, pas 1,45. La fenêtre est **0,60…2,30**, largeur 1,70 m, pour un appareil couché de 1,78 m avant les petits débords. Environ **0,93 m sur 1,78 m** du caisson est à gauche de l'ouverture. Carton et effets centrés à 1,45 ne corrigent pas cela.

Correction minimale cohérente :

- `story.ts:25` : **`WIN_X0 = 0.5`, `WIN_X1 = 2.4`** ; conserver les y. Ouverture de 1,90 m, même centre 1,45.
- `world.ts:139` : ajouter **`0.89*Math.sin(Math.PI/2*lift)`** à la coordonnée x du groupe pendant la rotation ; conserver le trajet actuel de son centre.
- `world.ts:142` : x final du groupe **`2.34`**, au lieu de `1.45`. Le caisson couvre alors **0,56…2,34**. Porter aussi y à **1,37** (terme **0.96** au lieu de `0.93` aux lignes 139 et 142), pour dégager le bas arrondi au-dessus de l’appui de fenêtre ; garder z = −2,39.
- `kitchen.ts:187` : retirer le troisième x, celui du **montant central** ; conserver les deux montants latéraux. Sinon le frigo traverse un montant intact.
- `kitchen.ts:189` : déplacer le pot à **x = 2.70**, au lieu de `WIN_X0+0.25` : sa position actuelle intersecte la zone du frigo couché. Ne pas masquer cette collision par des débris sans contact.

**Ne pas remplacer partout 1,45 par 2,34.** 1,45 reste le centre visuel pour la fenêtre, les flèches et les effets. 2,34 est l'ancrage du groupe après rotation. Appliquer ce paquet avant les réglages des plans 19–22.

### C2 — Les poses des personnages assis sont ignorées — P2

**`toon.ts:599–603`, appels `cast.ts:421–447`.** En `mode:"sit"`, les branches de bras assis précèdent la lecture de `pose`. Donc `crossed` au plan 10 et `shrug` au plan 11 ne donnent pas ces gestes. Le visage change ; les bras restent au repos. Ne pas les compter comme des changements de pose déjà exécutés.

Correction locale sans modifier le dessinateur commun : au plan 11, utiliser la branche assise existante **`wave: u < mt ? undefined : K(u,mt,6)`** pour faire réagir un bras. Pour le dormeur du plan 10, des bras au repos sont acceptables : inutile de créer une pose pour 1,53 s de sommeil.

### C3 — Tenue motivée et pose figée ne sont pas synonymes

Clignements, expressions, sueur, inclinaisons et accessoires donnent déjà de la vie. L'éventail et le sommeil justifient une tenue ; ils n'appellent pas un idle global. En revanche, garder le même geste de pointage 2,8 s pendant un recul qui rapetisse le héros affaiblit une nouvelle réaction. Détaillé au plan 22.

## Revue de chacun des plans

### Plan 2 — f89–196 · 2,97–6,53 s — Canicule / four

**Cadre :** le début vise volontairement la fenêtre ; le héros hors champ est normal. Le soleil entre dans le cadre, mais sa face s'aligne sur le montant central : à f100 son centre est vers **(374,1099)**, et le rayon rencontre le montant vers **(1,45 ; 1,60 ; −2,36)**. Le halo HOTTEST existe dans `Bridge.tsx:23`. Ensuite héros et journal deviennent lisibles. OVEN est une surimpression identifiable ; le vrai four reste éteint, correction déjà présente.

**P1 :** montant devant le visage du soleil. **P2 :** `offer` dure les 107 frames ; ce n'est pas un gel, car l'éventail, le corps et les expressions changent, mais OVEN gagnerait un changement de pose.

**Minimum :** C1 retire déjà le montant central, donc inutile de déplacer le soleil en plus. Si C1 est différé, `cast.ts:322`, **`sx = 3.2` au lieu de 2.6** donne un centre vers **(600,1101)** à f100 et un rayon central dégagé. `cast.ts:328`, **`pose: cook ? "shrug" : "offer"`**, `poseK` **0.4 sur cook**. Garder journal qui retombe et teinte OVEN. L'overlay dure environ 0,53 s : ne pas ajouter un second panneau.

### Plan 3 — f196–290 · 6,53–9,67 s — YANKS / PLANTS depuis le frigo

**Cadre :** la caméra vise bien le héros, mais commence à **x−0,87, z−1,48**, près du flanc droit dont l'épaisseur couvre environ x−0,84…−0,79. Elle avance vers **x−0,84**, puis continue sa poussée. Plusieurs rayons vers le visage rencontrent ce flanc au début, indépendamment des anciennes barres visibles sur s2/s3. À f249, le visage se dégage ; la silhouette dépasse déjà les deux bords. Ce rapproché ne prouve pas le planté des pieds.

**P1 :** masquage initial et rapprochement excessif. YANKS a burst, teinte froide, flocons et kick. PLANTS a bond et onde au sol, mais les pieds et l'onde ne sont pas dans ce cadre.

**Minimum caméra :** `story.ts:152`, positions **`[F1[0],1.20,F1[2]+0.30]` → `[F1[0]+0.03,1.20,F1[2]+0.32]`**, deux visées **`[H[0],1.45,H[2]]`**, fov **60 → 56**. Cela dégage le visage sans pousser dans la paroi. Un bref masque de porte au tout début de YANKS reste justifié par l'ouverture.

Pour rendre aussi PLANTS littéral, la version complète de `story.ts:152` est un **`chain` à deux poses** : première **`[[F1[0],1.20,F1[2]+0.30],[H[0],1.45,H[2]],60]`**, deuxième **`[[0.6,1.15,2.0],[H[0],0.85,H[2]],48]`**, mouvement **`[[W(3,32)-20,20]]`**. Il quitte le frigo entre f229 et f249 et arrive au corps entier sur PLANTS. À cette destination, silhouette actuelle vers **x189…890, y232…1604** à f249, sans obstacle sur le rayon du visage ; pieds et onde au sol ont alors une place. Cette proposition remplace le rv intérieur précédent, elle ne s'ajoute pas comme un second mouvement simultané. Passage caméra à vérifier en mouvement.

### Plan 4 — f290–419 · 9,67–13,97 s — Orteils / TEN / GLORIOUS / WORKS

**Cadre :** pieds visés au début ; la réduction de brume est bien dans `cast.ts:358`. Les deux nappes se superposent encore au sol : risque de voile blanc, illustré par les dernières planches. Le visage change ensuite d'expression et le minuteur est réellement envoyé vers la caméra.

**P1 certain : minuteur coupé et flou.** À f364 son centre est vers **(976,1396)**, distance ≈0,43 m, pour un carré de 0,14 m. À fov 40°, son emprise est de l'ordre de **880 px de côté** : il déborde fortement à droite. Le foyer reste le héros à environ un mètre, avec `DOF[4]=12`, donc le minuteur proche est fortement défocalisé. Plusieurs glints sortent aussi du cadre ; la victoire rogne les bras. TEN, GLORIOUS et WORKS ont chacun un effet : ils sont mal présentés, pas absents.

**Minimum :**

- `cast.ts:361`, dans `aim` : distance **0.65 au lieu de 0.42**, déport selon `cam.right` **0.04 au lieu de 0.07**, déport vertical **−0.12 au lieu de −0.07**. Garder la taille finale 0,14 m ; l'objet passe sous le visage avec une marge latérale.
- `story.ts:208` : **DOF 4 : 2 au lieu de 12**, solution la plus courte pour rendre le nombre net. Une bascule de foyer serait plus fine, mais ajoute du code.
- `story.ts:154`, deuxième pose : **`off(H,0.4,1.45,1.7)`**, visée **`off(H,0,1.42,0)`**, fov **44** ; troisième : **`off(H,0.65,1.25,2.35)`**, visée **`off(H,0,1.1,0)`**, fov **46**. Marge au visage, puis place aux bras de victoire.
- Si le voile cache encore les pieds : `cast.ts:358`, doses **0.5 → 0.25** et **0.4 → 0.18**, nombres **10 → 6** et **8 → 4**. Valeurs à confirmer sur la transparence finale, non mesurée ici.

### Plan 5 — f419–534 · 13,97–17,80 s — Horloge / UP / Not down

**Cadre :** horloge et thermomètre sont visés ; montée du mercure, glint, burst et kick existent. Mais le visage est vers **x1544 à f491**, puis **x1837 à f516** : hors cadre pendant UP et DOWN. Le dernier reveal commence à `W(65)+4`, donc **f520**, et dure 14 frames : il arrive à destination exactement à la fin du plan, **f534**.

**P1 :** réaction de négation manquée. `point` reste la pose ; la baisse tardive de `poseK` fait retomber le bras, sans vrai changement d'intention lisible.

**Minimum :** `story.ts:156`, dernier départ **`W(5,64)-4`**, au lieu de `W(5,65)+4`, durée **14** conservée : retour **f505–519**, puis environ 0,5 s de réaction. Dernière position **`[1.0,1.55,1.2]`**, visée **`[0.45,1.45,-1.7]`**, fov **44**. À cette destination, la largeur dessinée du héros rentre approximativement entre x224 et x964. Les jambes coupées sont normales dans ce plan de réaction.

`cast.ts:372` : **`pose: u < dn-2 ? "point" : "shrug"`** ; conserver colonne haute, sueur et affaissement. Ne pas faire redescendre le mercure pour illustrer DOWN.

### Plan 6 — f534–591 · 17,80–19,70 s — ONE / ENOUGH

**Cadre :** visage et chiffres 1 puis 2 lisibles ; lueur d'idée, regard et début de départ de dos présents. Le bas du corps est coupé dans ce rapproché, sans retirer l'information utile. Le héros n'est pas minuscule.

**Dynamisme :** ONE et ENOUGH ont deux accents (`cast.ts:387–389`), puis le personnage change d'intention avant la fin. Durée 1,90 s : pas de tenue trop longue ni de mot fort principal oublié.

**Verdict : conserver.** Pas de changement nécessaire dans ce périmètre. Ne pas élargir seulement pour montrer des pieds inutiles à ce beat.

### Plan 7 — f591–642 · 19,70–21,40 s — Traction du vieux frigo

**Cadre :** caméra et frigo suivent la même vitesse x ; poussière basse, poussière sur OLD, glint de poignée et sueur existent. Mais à f637 la silhouette couvre environ **x−202…702**, et le repère de visage est vers x78 : l'effort est rogné à gauche.

**P1 : cadre. P2 : jambes et contact.** Le héros reste `stand` en reculant : les jambes ne font pas de pas. La traction est déjà engagée à f591 ; DRAGS@600 n'ajoute pas d'impulsion, contrairement à OLD@614. La main et le frigo n'ont pas d'attache commune et le tilt oscille fortement.

**Minimum :** `story.ts:160`, conserver `x2` et son suivi, mais **`pos:[x2+0.7,1.3,2.9]`, `look:[x2-0.5,0.95,-0.2]`, `fov:50`**. À f637, silhouette vers **x104…721**, hauteur ≈52 % de l'écran.

`cast.ts:396` : mode existant **`stroll`**, **`phase:(0.018*u)/0.35`** liée au trajet ; tilt proche de **−10°** pendant le contact de traction. Sur DRAGS, un seul départ distinct : **`burst(out,u,W(74)-2,[x2,0.12,z2+0.3],0.45,"#d8c7a0",8)`**. OLD a déjà son glint ; ne pas le doubler. Recontrôler main/poignée après ce réglage de tilt.

### Plan 8 — f642–677 · 21,40–22,57 s — Le deuxième, TOO

**Cadre :** le miroir du frigo 2 est bien présent (`world.ts:150`) ; ne pas répéter l'ancienne demande d'inversion de porte. En revanche, à f660 le centre haut du frigo 1 projette vers **x−512**, contre **x860** pour le deuxième. Les deux nappes sont calculées, mais une est essentiellement hors cadre. Le héros rit puis lève les bras ; TOO est accentué.

**P0 :** un frigo ouvert est visible, mais l'ajout du deuxième ne se lit pas. La main est à position fixe tandis que la poignée tourne : contact à vérifier aussi.

**Minimum :** `story.ts:162`, rv **`[-0.5,1.7,3.1] → [-0.4,1.6,2.9]`**, deux visées **`[-0.4,1.0,-1.0]`**, fov **54 → 54**, durée **30** conservée. Le recul sert la comparaison tout en gardant un héros de plan moyen. Garder le miroir et les effets ; contrôler la poignée réelle au mot TOO, pas seulement le centre du burst.

### Plan 9 — f677–778 · 22,57–25,93 s — BOTH FREEZERS / CLIMBS / BUTTER

**Cadre :** au mot FREEZERS, le centre du second freezer est vers **x1213 à f690**, hors de l'écran. Ensuite le héros entre dans le caisson. Sur BUTTER, sa tête et son corps débordent à droite tandis que le beurre est à gauche vers **(167,1333)**. Objet et réaction sont poussés aux deux bords.

**P0 : le pied ne touche pas le beurre.** Vrai beurre vers **(−1,60 ; 0,375 ; −0,87)**. Héros assis **(−1,15 ; 0,12 ; −1,11)**, pieds dessinés vers **y0,159**, pied gauche sensiblement à droite du beurre. Il est déjà assis vers f737, sans descente de pied à BUTTER@762. Splat et écrasement du mesh sont synchronisés, mais sans préparation/contact visibles. Le splat est proche du vrai beurre : **ce n'est pas cet effet qu'il faut déplacer arbitrairement**.

**Minimum cadre :** `story.ts:164`, première pose **`[[-0.2,2.15,2.65],[-0.45,1.1,-1.1],54]`** ; deuxième **`[[-0.9,1.3,1.6],[-1.1,0.95,-1.05],50]`** ; troisième **`[[-1.1,1.0,1.2],[-1.3,0.7,-1.0],50]`**. Garder les dates des reveals. La dernière destination projette l'actuel héros environ en **x397…961, y462…1416**.

**Contact local à transmettre à 10–11 :** `cast.ts:420`, destination assise en x **`F1[0]-0.19`**, au lieu de `F1[0]+0.05`, soit −0,24 m. Préparer le corps assis à **y0,40**, puis descendre à **y0,32** entre **`bt-6` et `bt`** : **`0.40-0.08*K(u,bt-6,6)`**. Le pied rejoint la hauteur du beurre au mot ; garder les drops après. Pour la profondeur, destination assise **z = `F1[2]+FD/2+0.24`**, au lieu de `+0.03`, soit z−0,90 : le pied gauche de la carte orientée vers la caméra approche alors la profondeur du beurre, au lieu de rester 24 cm derrière. Reprendre **x = `F1[0]-0.19`, y = 0.32, z = `F1[2]+FD/2+0.24`** pour les assis des plans 10–11 afin d'éviter un saut de raccord.

Ces valeurs rapprochent le pied du beurre dans les trois axes ; l'alignement précis de la semelle, de la porte oscillante et du beurre doit encore être contrôlé au contact rendu. **Une gerbe jaune ne valide pas ce contact.**

### Plan 10 — f778–824 · 25,93–27,47 s — Nuit

**Cadre :** le dormeur est lisible et assez grand ; la tenue est motivée, avec hochement de tête et brume basse. Les deux moteurs ne sont pas réellement montrés : le frigo 2 est très loin à droite, centre haut vers **x2907 à f810**. À cette frame, les trois Zzz ont leurs centres vers **y−489, −61 et −253**. Les lignes de moteur sont derrière les caissons et ne prouvent pas visuellement le fonctionnement des deux appareils.

**P2 :** effets calculés hors champ. NIGHT a déjà son changement de lumière. Le plan ne dure que 1,53 s : pas besoin d'une nouvelle pose de réveil, ni d'un éclair.

**Minimum :** `cast.ts:438`, Zzz à **`pos[0]+0.15+0.12*ph`**, **`1.35+0.18*ph`**, au lieu de `+0.25+0.25*ph` et `1.65+0.45*ph`. Conserver ce gros plan de dormeur plutôt que chercher à y réunir deux moteurs. Appliquer le raccord assis du plan 9 si le contact est corrigé. Les bras « crossed » ne sont pas exécutés : C2.

### Plan 11 — f824–893 · 27,47–29,77 s — Réveil / MELTED

**Cadre :** beurre réellement déformé, gouttes et flaque animées. Mais le reveal rapproche encore en visant à gauche du héros : à f861 sa silhouette atteint **x1311**, à f888 **x1461**, avec visage vers x1033. Le dégoût sort progressivement du cadre alors que la fonte à gauche est visible.

**P1 :** action et réaction ne sont pas réunies. **P2 :** `shrug` est ignoré en mode assis. MORNING est porté par la nouvelle lumière ; un lever de soleil dans la fenêtre n'est pas établi par ce cadrage.

**Minimum :** `story.ts:166`, positions **`[-0.65,1.1,1.6] → [-0.9,1.15,1.45]`**, visées **`[-1.3,0.75,-1.05] → [-1.35,0.75,-1.05]`**, fov **46 → 46**. Garder le reveal de 18 frames lié à MELTED. La destination rentre l'actuel héros vers **x441…994**. Reprendre le raccord assis du plan 9 et le `wave` de C2. Pour MORNING, au maximum **un glint à `W(103)-2` sur le beurre**, pas un flare global qui efface la fonte.

### Plan 12 — f893–967 · 29,77–32,23 s — Pourquoi HOTTER ?

**Cadre :** main et visage visibles au début. La caméra finit cependant à **[0.6,2.0,−0.6]**, côté avant, en visant le dos vers z−2. Les coils sont derrière le caisson à z≈−1,91. À f944 le rayon vers la grille/étoile rencontre d'abord le flanc vers **(−0,79 ; 1,19 ; −1,67)**. Le héros finit au bord gauche ; le « ? » démarre avec son centre vers **y−201**. L'orbite automatique est désactivée pour ce plan : elle ne révélera pas le dos ensuite.

**P0 :** mécanisme caché par l'objet qui devrait l'expliquer. Le halo sur le mur ne suffit pas à faire reconnaître une grille.

**Minimum complet :** réutiliser la vue en coupe du plan 17. `world.ts:164`, masquer le fond aussi en base12 : **`base !== 17 && base !== 12`**. `story.ts:168`, deuxième pose **`[[0.6,1.8,-4.6],[-0.7,1.15,-1.6],54]`**. Garder le début et le reveal. La destination remet le héros vers **x116…530**, la grille vers **(896,1092)**, et le « ? » dans l'image ; rayon vers la grille dégagé. Le fond est volontairement en coupe, sans voir à travers le caisson.

`cast.ts:463`, hotStar **`0.4+0.6*s`** au lieu de `0.6+1.2*s`, pour souligner la grille sans la remplacer. Le trajet entre l'avant et la destination arrière reste à regarder en mouvement ; ne pas valider ce passage par le seul point final.

### Plan 13 — f967–1070 · 32,23–35,67 s — NO COLD / HEAT

**Cadre :** carte plein cadre à fond bleu opaque, aucun meuble ou porte devant. Le tampon répond à COLD ; points et burst répondent à HEAT, ce dernier trois frames avant le mot. Carte en dérive/poussée continue. L'absence de héros est justifiée par l'insert.

**Dynamisme :** pas de mot fort principal oublié. Le tampon recouvre temporairement une partie des points, mais cet accent n'est pas un obstacle permanent. La taille du schéma permet sa lecture.

**Verdict : conserver.** Pas de nouveau personnage ou effet. La lisibilité typographique définitive reste à vérifier avec les sous-titres.

### Plan 14 — f1070–1169 · 35,67–38,97 s — GRABS / BOX / COILS / BACK

**Cadre :** carte lisible, circuit fermé dessiné et lumière qui le parcourt. Points en mouvement et burst BACK sur le côté du mécanisme ; pas d'obstacle de décor.

**P2 : synchronisation, pas gel.** `fridgefx.ts:176,189,198` utilise la fraction globale `k`. La grille commence sa chauffe vers **f1115**, alors que COILS est à **f1137** ; « OUT THE BACK » apparaît vers **f1120**, avant BACK@1150. GRABS et BOX n'ont pas de changement local propre au-delà du mouvement engagé.

**Minimum :** `cast.ts:469–472`, garder `k` pour 13/15 et passer pour le mode 14 un avancement lié aux mots : **`k14 = 0.45*K(u,W(128)-3,W(139)-W(128)) + 0.55*K(u,W(139)-3,W(142)-W(139)+6)`**. Cela lance la prise sur GRABS et la chauffe autour de COILS. Garder le burst BACK. BOX peut être une étape de la même prise suivie ; pas besoin d'un éclat pour chaque nom commun.

### Plan 15 — f1169–1282 · 38,97–42,73 s — Porte / cuisine / IN

**Cadre :** recul interne, frontière de pièce, porte pivotante, points circulants, boucle jaune et « STILL IN HERE! ». La limite de cuisine rentre dans la texture grâce au zoom interne à 0,65. Aucun décor devant.

**Dynamisme :** OPEN a l'ouverture, KITCHEN l'élargissement, IN la fermeture de boucle et le burst. Lumière et points continuent de bouger. Le résultat d'IN reste environ 19 frames avant la fin, soit un peu plus de 0,6 s.

**Verdict : conserver.** Pas de correctif indispensable. Les futurs sous-titres vers y1470 peuvent concurrencer la partie basse du schéma ; contrôle sur export sous-titré requis, sans inventer un chevauchement déjà observé.

### Plan 16 — f1282–1374 · 42,73–45,80 s — Balai / miettes / OTHER

**Cadre :** la caméra est bien devenue oblique, et le contact au sol se lit mieux que dans les anciens états. Mais le héros recule encore de **0,25 m après l'arrêt**, tandis que la caméra suit sa position nominale. À f1369, silhouette vers **x−404…336**, visage vers **x−102**, hors champ. La correction récente ne résout donc pas la fin.

**P1 :** réaction d'arrêt coupée. **P2 :** les miettes partent à f1288, **17 frames avant CRUMBS@1305**, sans accent propre. Les jambes sont en `stand` ; `walk` fait seulement osciller le mesh et le balai. Le « ! » commence à f1364 : dix frames avant la coupe, dont sept de pop. Balai et inclinaison du héros n'ont pas d'attache main/manche commune.

**Minimum cadre :** `story.ts:173`, **`cx = hx+0.10-0.125*K(u,s1,10)`** au lieu de `hx+0.35` ; position **`[cx+0.25,2.7,0.9]`**, visée **`[cx-0.05,0.65,-1.2]`**, fov **50**. À f1369, silhouette vers **x108…670**, tas terminal vers **x968** : les deux informations sont présentes.

`cast.ts:480`, **`mode: stop ? "stand" : "stroll"`**, **`phase:(px+1.3)/0.35`** liée au trajet. `cast.ts:487`, « ! » à **`s1+4`**, au lieu de `s1+12`. Pour CRUMBS, un seul glint au bord du tas : **`glint(out,u,W(162)-2,[px,0.08,z+0.1],0.16,8)`**. Ne pas ajouter une poussière devant le contact. Vérifier l'attache main/manche sur la caméra corrigée.

### Plan 17 — f1374–1501 · 45,80–50,03 s — Compresseur / électricité / chaleur

**Cadre :** le masquage du mur est bien dans `world.ts:164`. **Le mécanisme n'est plus caché par un mur plein** ; ne pas reconduire l'ancien défaut des images s2. L'axe arrière vise le compresseur, la prise, puis la grille. Pas de héros, ce qui convient au détail mécanique.

**P1 local : départ électrique derrière sa plaque.** `sk.z = BACK_Z+0.04` vaut −2,36, et le glint ajoute encore +0,02. Depuis la caméra en z−3,5, le boîtier commence à z−2,40 et masque ce départ. Prise et compresseur sont projetés dans le cadre à ELECTRICITY, mais la projection seule ne prouve pas le dégagement. Au mot EXTRA HEAT, le compresseur finit près du bas : acceptable si le transfert a déjà été lu.

**P2 :** NONSTOP@1399 ne modifie pas les vibrations/lignes déjà actives depuis le début. ELECTRICITY a ses pulses ; EXTRA HEAT a étoile, grille et kick.

**Minimum :** `cast.ts:491`, **`sk.z = BACK_Z-0.06`** ; `cast.ts:498`, glint à **`sk[2]-0.02`**, côté caméra. Garder l'arrivée au-dessus du compresseur. `world.ts:147`, en base17, amplitude de vibration **`0.004+0.003*smoothK(u,wl(176)-3,4)`**, multipliée par le sinus existant ; garder 0,004 la nuit. NONSTOP produit alors un changement sans grand éclair masquant le mécanisme.

### Plan 18 — f1501–1600 · 50,03–53,33 s — Deux radiateurs coûteux

**Cadre :** les deux appareils sont présents au début, mais le deuxième est au bord droit, centre haut vers **x999 à f1508**. Les billets viennent du portefeuille et partent dans deux directions : bonne cause/conséquence. Le visage réagit sur EXPENSIVE puis HEATERS, mais le punch final rogne des parties de tête et de mains.

**P1 :** marge insuffisante. **P2 :** halos rouges derrière les corps opaques (`cast.ts:510`), coils au dos : les façades ne deviennent pas réellement rouges. Le héros est teinté, mais les appareils peuvent rester « deux frigos blancs avec chaleur derrière ».

**Minimum :** `story.ts:177`, premier z **2.4 au lieu de 2.0**, premier fov **54 au lieu de 50** ; dernière position **`[0.2,1.55,1.65]`** au lieu de `[0.2,1.55,0.9]`. Garder le punch 0,85.

Pour le verdict sur les objets, réutiliser `Fridge.setBody()` : `world.ts:126–143`, réinitialiser les corps à **`#f3e8cc` / `#9fdcc4`**, puis uniquement en **base18 après `wl(192)-2`**, passer à **`#f0835b` / `#e98b62`**. Conserver les ondulations ; aucun halo opaque supplémentaire devant les billets.

### Plan 19 — f1600–1700 · 53,33–56,67 s — Débrancher / pousser

**Cadre et action :** extinction du spare vers f1610 bien présente. Mais **`F2.plug` n'est jamais déplacée** : position fixée dans `kitchen.ts:129`, pas de retrait dans `world.ts`. Le puff est en **(0,15 ; 0,35 ; −0,60)**, pas à la vraie fiche. À `sv-8`, le héros saute d'environ x−0,2 à x−1,92. Sur SHOVES@1644, sa silhouette entière est hors cadre, environ **x−839…−217**. À f1685 le visage rentre mais le rayon rencontre le spare vers **(0,62 ; 1,48 ; −1,19)**. Enfin C1 cache une moitié du frigo final derrière le mur.

**P0 :** extraction, préparation, poussée et réaction ne se lisent pas comme une chaîne. Le root du frigo monte et roule déjà avant la poussée ; la main ne suit pas une prise commune. Une vignette ou un simple fov ne répare pas ce plan.

**Correction minimale à traiter comme un petit bloc de mise en scène :**

1. Appliquer C1. `world.ts:152`, caler `unplug` sur **`wl(195)`**, au lieu de u10 arbitraire : **`smoothK(u,wl(195)-1,4)`**.
2. Retirer réellement la fiche : après la pose du spare, réinitialiser sa position locale à **`[0.32,0.35,-FD/2-0.42]`**, puis extraire de **0,12 m en z local positif** avec **`smoothK(u,wl(195)-1,6)`**. Le puff doit suivre **`F2.plug.getWorldPosition(...)`**, ou cette même transformation, pas l'actuel point fixe. La main atteint la fiche avant f1609 ; l'extinction suit le début du retrait. Le câble doit rester raccordé à la fiche pendant ce petit trajet.
3. `cast.ts:518–520`, remplacer le saut à `sv-8` par une approche de **8 frames**, préparée dès **`sv-16`**. Ne pas laisser le frigo commencer sa translation/rotation avant le contact.
4. `story.ts:179`, pour la poussée, calculer **le même `mv` et `fx1` que `cast.ts:517`**, puis suivre l'action. Base de réglage : **`pos:[fx1+0.7,1.9,2.4]`, `look:[fx1-0.25,1.1,-1.75]`, `fov:58`**. Conserver un détail de fiche avant cette phase.
5. Le spare bloque la fin : le sortir du couloir de vue/poussée. Place de travail explicite : **`[2.15,0,-1.35]`** pendant la poussée. **Pas de téléportation à f1636** : déplacer cet appareil après débranchement en le montrant, ou établir son emplacement avant le gros plan de fiche. Réajuster alors la prise et son contact.

Les valeurs de l'étape 4 sont un **point de départ**, pas une réparation vérifiée de toutes les occultations. Portes, emplacement du spare, main et rotation doivent être réglés ensemble. Pour réduire le travail, retirer un reveal intermédiaire vers la fenêtre et consacrer ce temps à une seule poussée suivie. Le joint et l'extérieur disposent des plans 20 et 21. C'est la zone où trois nombres de caméra ne constituent pas une correction complète.

### Plan 20 — f1700–1735 · 56,67–57,83 s — Sceller le pourtour

**Cadre :** le héros est volontairement de dos, mais sa tête arrive déjà au bord gauche à f1721. Les bords de fenêtre projettent vers **x−671 et x1482** : le pourtour à fermer n'entre pas dans l'image. Les bandes apparaissent successivement, sans main calée sur chacune ; le carton est entièrement présent dès le début.

**P1 :** dernier trou non identifiable. Les glints de `cast.ts:530` descendent en zigzag depuis y2,15, tandis que les vrais strips (`kitchen.ts:235`) sont en deux rangées, y≈1,05 et 2,10. Le burst GAP vise le bas droit ; la dernière bande créée est en haut droit.

**Minimum :** après C1, `story.ts:180`, rv **`[1.0,1.65,1.65] → [1.05,1.6,1.35]`**, deux visées **`[1.35,1.30,-2.30]`**, fov **54 → 52**. La destination contient le héros de dos et la largeur du montage corrigé.

`cast.ts:530`, glints sur les vrais centres : **x = `WIN_X0+0.1+(i%3)*0.45`**, **y = `WIN_Y0+0.1+Math.floor(i/3)*(WIN_Y1-WIN_Y0-0.2)`**, **z = `BACK_Z+0.11`** ; départs `7+i*3` conservés. `cast.ts:531`, burst GAP sur la dernière bande : **`[WIN_X0+1.0,WIN_Y1-0.1,BACK_Z+0.11]`**. Pour le dernier contact, remplacer le sinus libre de `gripY` par une montée/appui sur cette bande dans les **six frames avant GAP**, tenue ensuite ; ajuster la main dessinée à la bande à travers la caméra corrigée. Ne pas ajouter des particules pour dissimuler l'écart.

### Plan 21 — f1735–1794 · 57,83–59,80 s — Chaleur dehors

**Cadre :** absence de héros adaptée à la démonstration. Flèche, ondulations, burst et glints existent sur OUTSIDE. Mais le centre réel ancien du frigo est vers **x1088 à f1765** : l'image peut surtout montrer carton et flèche, sans la source complète.

**P1 :** remettre la grille source dans l'image avant la grande flèche. Le scotch reste aussi caché de l'extérieur : z−2,30 derrière le carton en z−2,45 depuis la caméra extérieure.

**Minimum :** C1, puis `story.ts:182`, positions conservées, visées **`[1.45,1.5,BACK_Z] → [1.45,1.7,BACK_Z]`**, fov **50 → 50**. À destination, l'étendue corrigée de l'appareil projette approximativement entre **x179 et x950**. Garder la montée sur OUTSIDE.

Pour lire le scotch dans le gag extérieur, `kitchen.ts:235`, ajouter une copie arrière comme enfant de chaque bande : **`const rear=t.clone(); rear.position.set(0,0,-0.4); rear.rotation.set(0,0,0); t.add(rear);`**. Elle hérite de l'apparition de sa bande, sans doubler les six événements de `world.ts:166`. Elle se retrouve vers z−2,70, côté extérieur. Ce détail sert surtout le plan 22.

### Plan 22 — f1794–1964 · 59,80–65,47 s — Congratulations / clim / ugliest

**Cadre :** fierté, confettis, ampoule et geste final présents. Mais la silhouette initiale couvre environ **x−128…333 à f1796**, encore coupée sur REINVENTED. À f1868, centre de la clim vers **x−96**, centre réel ancien du frigo vers **x1328** : les objets comparés sont hors champ de chaque côté. La vraie clim est à x positif dans le monde et apparaît à gauche depuis l'extérieur : ce retournement est normal, pas une erreur de décor.

**P1 :** comparaison coupée. **P2 :** « point » dure environ **f1839–1923**, soit **2,8 s**, pendant que le recul ramène le héros à environ 23 % de la hauteur. Un large peut montrer la relation entre les deux machines, mais pas porter seul une nouvelle réaction. UGLIEST a un « ! » ; ni le carton ni le scotch ne changent réellement.

**Minimum :** après C1 et les bandes arrière, `story.ts:184`, remplacer les trois poses par :

- Début héros : **`[[2.5,1.55,-7.0],[2.3,1.35,-3.0],46]`**. Silhouette actuelle vers **x116…513**, dégagée du bord gauche.
- Comparaison AIR CONDITIONER : **`[[2.8,2.0,-11.0],[2.7,1.35,-3.0],54]`**. Large de relation bref ; le héros plus petit est justifié ici par les deux machines.
- UGLIEST : **`[[2.3,1.8,-8.2],[1.95,1.35,-2.9],50]`**. Revenir vers le montage et son propriétaire, au lieu de reculer davantage. Héros actuel vers **36 % de hauteur**, silhouette x130…478. La clim voisine peut sortir après avoir servi la comparaison.

Conserver les dates des reveals. `cast.ts:545`, interrompre le pointage : **`pose: u < rv2-3 ? "hips" : u < ug ? "point" : u < ev ? "hips" : "cheer"`**. La fierté demeure, mais un vrai changement précède le salut.

Sur UGLIEST, réutiliser la dernière bande : `world.ts:166–168`, en base22, rotation supplémentaire de **0 → 0,15 rad entre `wl(224)-3` et `wl(224)+5`**, puis tenue. Remettre sa rotation de base à **+0,3 rad** avant l'addition afin d'éviter un état résiduel entre frames. Ce mouvement devient utile seulement avec la copie extérieure et le resserrement ; ne pas le substituer à ces corrections de cadre.

## Couverture des mots forts

Le tableau distingue effet absent, effet continu sans accent et effet présent mais mal cadré. Il ne demande pas une explosion sur chaque nom commun.

| Plan | Mots / événement | État actuel |
|---|---|---|
| 2 | HOTTEST / OVEN | Accents présents ; soleil coupé par le montant, pose OVEN à renforcer. |
| 3 | YANKS / PLANTS | Effets présents ; flanc et gros plan empêchent de lire les pieds. |
| 4 | COLD/TOES / TEN / GLORIOUS / WORKS | Servis ; voile possible, minuteur coupé/flou, victoire serrée. |
| 5 | HOUR / UP / NOT DOWN | HOUR/UP servis ; négation sans réaction cadrée à temps. |
| 6 | ONE / ENOUGH | Servis, pas d'ajout nécessaire. |
| 7 | DRAGS / OLD | OLD servi ; DRAGS sans impulsion distincte du trajet engagé. |
| 8 | OPENS / TOO | Servis ; premier frigo hors cadre, comparaison perdue. |
| 9 | BOTH FREEZERS / CLIMBS / BUTTER | Gerbes/trajet présents ; deuxième freezer hors cadre, contact beurre absent. |
| 10 | MOTORS / NIGHT | Sommeil/lumière présents ; moteurs et Zzz mal visibles. |
| 11 | MORNING / MELTED | Lumière/fonte présentes ; réaction coupée, bras assis inchangés. |
| 12 | COLD / HOTTER | Froid présent ; grille/star cachés, « ? » trop haut. |
| 13 | COLD / HEAT | Tampon, points et burst présents. |
| 14 | GRABS / BOX / COILS / BACK | Mouvement/BACK présents ; événements intermédiaires à recaler. |
| 15 | OPEN / KITCHEN / IN | Ouverture, élargissement et boucle présents. |
| 16 | CRUMBS / OTHER | CRUMBS sans accent local ; OTHER servi, réaction hors cadre. |
| 17 | COMPRESSOR / NONSTOP / ELECTRICITY / EXTRA HEAT | Mécanisme animé ; NONSTOP sans changement, départ électrique derrière sa plaque. |
| 18 | TWO / EXPENSIVE / HEATERS | Cascades/portefeuille/tint héros présents ; façades non teintées. |
| 19 | UNPLUGS / SHOVES / WINDOW | Lumière/puff/trajet/burst présents ; chaîne de contacts et cadre incomplets. |
| 20 | SEALS / GAP | Bandes présentes ; mains/reflets et dernier joint mal reliés. |
| 21 | OUTSIDE | Flèche/burst/glints présents ; grille source à recadrer. |
| 22 | CONGRATULATIONS / REINVENTED / AIR CONDITIONER / UGLIEST | Confettis/ampoule présents ; comparaison coupée, pointage long, défaut matériel statique. |

## Ordre d'intervention

1. **C1, puis cadres 20–22** : ne pas régler des caméras pour compenser le mauvais centre du frigo.
2. **Plan 19 en une action lisible** : fiche retirée, approche sans saut, main au contact, poussée suivie, spare hors de la ligne de vue.
3. **Grille du plan 12 et deux appareils des plans 8–9.**
4. **Contact beurre et raccords**, puis réactions coupées des plans 5, 7, 11 et 16.
5. **Minuteur net dans le cadre** ; alléger la brume seulement si elle cache encore les pieds.
6. Finir par DRAGS, NONSTOP, CRUMBS, les dates du schéma 14 et la pose finale. **Plans 6, 13 et 15 : conserver.**

## Trois verdicts et portée

**Technique :** caméras mobiles, fondus et nombreux effets existent ; la coupe du plan 17 est déjà corrigée. Les défauts de transformation, cadre et contacts ci-dessus restent à traiter. Compilation, stabilité de rendu et coût du film non évalués : ce n'est pas un audit logiciel général.

**Lisibilité téléphone : à corriger avant validation.** Plusieurs pertes de sujet sont établies sans rendu. La fin peut réutiliser les objets existants ; le plan 19 exige une mise en scène locale, au-delà d'un fov. Les jambes coupées dans un rapproché volontaire ne sont pas sanctionnées ; les visages, mains, sources et conséquences utiles hors champ le sont.

**Conformité DENSITY / STAGING : partielle.** La richesse des effets et plusieurs changements de jeu sont réels. Les manques concernent surtout préparation → contact → conséquence → réaction et l'accent exact sur certains mots. Aucune comparaison de vidéo avec la chaîne de référence ni mesure de similarité effectuée.

**Non vérifié :** animation à vitesse normale, transparence/flou/bloom finaux, son, sous-titres brûlés, `alive`, `density_check`, résultat des propositions après application. Les anciennes planches ne valident pas les dernières sources. Le rendu déjà en cours n'a été ni lancé, ni interrompu, ni modifié par cette revue.

Seul ce fichier est écrit ; aucun code, voix, script ou image modifié. Risque restant : prendre une projection dans le cadre pour la preuve d'un contact ou d'une réaction. La validation suivante doit regarder les événements en mouvement après correction, avant de déclarer tous les plans visibles.


## Vérifié sur les planches s5

**Les onze planches `sheet00.jpg` à `sheet10.jpg` ont été ouvertes et regardées, soit les 63 vignettes des plans 2 à 22.** J'ai également ouvert les fichiers individuels `x_202`, `x_355`, `x_772`, `x_784`, `x_1019`, `x_1328`, `x_1438`, `x_1694`, `x_1718` et `x_1958.jpg` pour examiner les masques, les contacts, le texte et les découpes. Aucune nouvelle image produite. L'index correct est `~/claude-server/fridge-short/words_index.txt`.

Le verdict **OK / à corriger porte sur la lisibilité des images fournies au téléphone**. Trois vues par plan ne prouvent ni la durée d'une pose, ni le déroulement préparation/contact/réaction, ni la bonne synchronisation d'un effet bref. **Un burst absent des trois prélèvements n'est pas déclaré absent du film.** Une sortie de champ dans une de ces images est en revanche un problème observé. Les fov ci-dessous sont verticaux. Fichiers de code sous `~/remotion-shorts/src/videos/fridge/` ; lignes identiques à celles de la première partie.

### Ce que s5 confirme ou corrige dans la première revue

- **Confirmé :** au plan 19, le spare et ses portes occupent réellement le cadre et cachent la poussée. Ce n'est pas seulement un risque déduit de positions.
- **Confirmé :** au plan 4, le minuteur est coupé et flou ; aux plans 8–9, les deux appareils ne sont pas montrés ensemble de façon suffisante ; le plan 12 ne révèle pas sa grille ; le plan 16 perd sa réaction finale.
- **Nuancé au plan 3 :** f243 et f284 montrent bien le visage, lisible et dégagé. Il serait faux de qualifier tout le plan de masqué. Le défaut observé est l'entrée blanche f202, puis l'absence de pieds dans ce rapprochement ; une tête en gros plan n'est pas en soi une erreur.
- **Corrigé au plan 10 :** les Zzz **sont visibles** à f784, f801 et f818, même si certains touchent le bord supérieur. Je retire la formulation trop générale « Zzz hors champ ». Le nouveau défaut prioritaire est le passage de traits d'étagères et d'une zone cyan sur le héros.
- **Confirmé au plan 17 :** la coupe du mur fonctionne. Le dos du frigo, les coils et le compresseur se voient. Il reste un problème de lecture de l'alimentation, pas un mur qui cache toute la scène.
- **Révisé au plan 13 :** le schéma est visible, mais le tampon se superpose réellement aux points et rend « MADE HERE » brouillé. Le précédent verdict « conserver » devient **à corriger sur ce détail**.
- **OK au plan 14 pour le cadre :** circuit, lueurs et sortie arrière sont lisibles sur les trois images. Le recalage temporel suggéré plus haut n'est pas une correction de lisibilité imposée par s5.

### Priorités visuelles

| Gravité | Plans | Défaillance observée |
|---|---|---|
| **P0 — action centrale perdue** | **19, 9, 12, 16, 8, 20** | Poussée cachée ; pied/beurre dissociés ; grille invisible ; balai caché puis réaction hors champ ; deuxième appareil sans comparaison ; scellement sans mains lisibles. |
| **P1 — information ou réaction dégradée** | **3, 4, 5, 7, 10, 11, 13, 17, 18, 21, 22** | Entrée vide, objet coupé/flou, visage rogné, superpositions, prise illisible ou chute incomplète. |
| **P2 — détail comique** | **2** | Visage du soleil masqué ; gag OVEN, lui, lisible. |
| **OK sur ces images** | **6, 14, 15** | Sujet utile, explication ou réaction immédiatement identifiables. |

Les 21 verdicts ci-dessous sont regroupés par gravité. Les valeurs proposées ne sont pas de nouveaux rendus validés. Lorsqu'une correction commune suffit, il faut l'appliquer une fois, sans cumuler plusieurs solutions pour le même défaut.

### P0 — À corriger avant validation de l'action

#### Plan 19 — À corriger — f1606 / f1650 / f1694 · sheet08

**Vu :** à f1606, les portes vertes cachent une partie du héros et sa main ; aucune extraction de fiche n'est reconnaissable. À f1650, le frigo vert remplit presque toute l'image : le spectateur ne voit pas la poussée. À f1694, il voit un intérieur de frigo flou, des étagères, du lait et des œufs ; ni héros, ni contact, ni fenêtre traversée ne sont lisibles. Le « ! » en haut, près de l'horloge, n'a plus de personnage clairement associé. **C'est la priorité absolue.**

**Minimum :** reprendre ensemble `story.ts:179`, `cast.ts:517–523` et `world.ts:137–152`, comme détaillé au plan 19 de la première partie. Suivre le même `fx1` que le héros, avec base de cadrage **`pos:[fx1+0.7,1.9,2.4]`, `look:[fx1-0.25,1.1,-1.75]`, fov 58** ; dégager le spare du couloir de vue, emplacement de travail **`[2.15,0,-1.35]`** à établir par une action/raccord lisible, jamais par une disparition instantanée. Fiche : retrait local **0,12 m en +z sur six frames à partir de `wl(195)-1`**, puff au vrai point de fiche. Remplacer le saut du héros par **huit frames d'approche dès `sv-16`**. Appliquer le recentrage du frigo couché C1.

**Limite du correctif :** ces coordonnées donnent un départ de réglage ; elles ne suffisent pas seules à valider les prises et les portes. Il faut simplifier ce plan en une poussée suivie et visible. Ne pas ajouter de gerbe, ni simplement augmenter la force du « ! » : les trois images montrent que l'action manque derrière le premier plan.

#### Plan 9 — À corriger — f683 / f728 / f772 · sheet03

**Vu :** à f683, le freezer crème n'est qu'un morceau à gauche et le freezer vert déborde à droite ; « BOTH » n'a pas son image de comparaison. À f728, tête hors cadre et jambes géantes : on ne distingue pas une montée préparée dans le frigo. À f772, le splat jaune est à gauche, alors que le pied visible est sous le héros à droite. La tête est coupée à droite et en haut. On peut nommer « beurre + surprise », mais pas voir « il pose son pied dedans ». La gerbe remplace le contact.

**Minimum :** `story.ts:164`, trois poses **`[[-0.2,2.15,2.65],[-0.45,1.1,-1.1],54]`**, **`[[-0.9,1.3,1.6],[-1.1,0.95,-1.05],50]`**, **`[[-1.1,1.0,1.2],[-1.3,0.7,-1.0],50]`**, dates inchangées. `cast.ts:420` : destination assise **x `F1[0]-0.19`**, **z `F1[2]+FD/2+0.24`**, puis descente **`y=0.40-0.08*K(u,bt-6,6)`**. Reporter l'assis final **y0,32** dans les plans 10–11. Vérifier ensuite la semelle sur le beurre ; garder le splat de taille actuelle, sans l'élargir pour combler l'écart.

#### Plan 12 — À corriger — f899 / f930 / f961 · sheet05

**Vu :** à f899 le héros et le froid se comprennent ; à f930 le visage reste lisible. Mais à f961 son visage est coupé à gauche, et le décor visible est la façade/flanc du frigo avec la cuisinière. **La grille chaude n'est visible sur aucune des trois images.** Les lignes orange indiquent la chaleur, sans montrer l'organe qui la produit. Le « ? » n'est pas lisible dans ces prélèvements ; cela ne prouve pas qu'il n'apparaisse jamais entre eux.

**Minimum :** `world.ts:164`, coupe du fond aussi en base12 : **`base !== 17 && base !== 12`**. `story.ts:168`, deuxième pose **`[[0.6,1.8,-4.6],[-0.7,1.15,-1.6],54]`**, au dos comme au plan 17. `cast.ts:463`, étoile **`0.4+0.6*s`** au lieu de `0.6+1.2*s`, pour garder la grille visible quand elle frappe. Ne pas chercher à révéler ce dos depuis l'axe avant actuel.

#### Plan 16 — À corriger — f1288 / f1328 / f1368 · sheet07

**Vu :** à f1288, la porte crème traverse en diagonale le héros, son bras et le balai : préparation/contact cachés. À f1328, le plan fonctionne beaucoup mieux : héros, balai et miettes identifiables, visage d'effort clair. L'image individuelle montre cependant la main noire légèrement séparée du manche. À f1368, le tas est à droite mais le visage et la majeure partie du corps sortent à gauche ; l'après-geste et la réaction disparaissent. Les miettes sont petites mais discernables : pas besoin d'une grosse poussière de plus.

**Minimum :** `world.ts:131–143`, **`if(base===16){d1=0;z1=0;}`** avant `F1.set()` pour fermer les portes du frigo dans cette analogie et libérer le premier plan. `story.ts:173`, **`cx=hx+0.10-0.125*K(u,s1,10)`**, position **`[cx+0.25,2.7,0.9]`**, visée **`[cx-0.05,0.65,-1.2]`**, fov **50**. Le recul final de l'acteur reste ainsi dans le cadre.

Pour la main/manche, `cast.ts:480–482`, figer d'abord **tilt à 0** et rotation du balai à **−0,55 rad**, au lieu des deux oscillations indépendantes ; recaler le centre du balai sous le point de main sur ce cadre avant de remettre un mouvement motivé. Les coordonnées de ce contact restent à ajuster après le changement de caméra : je ne donne pas un décalage arbitraire prétendument validé. Avancer le « ! » à **`s1+4`** si cette réaction est conservée. Le gain principal vient des portes et du cadre, pas d'un nouvel effet.

#### Plan 8 — À corriger — f648 / f660 / f671 · sheet03

**Vu :** le vert s'ouvre, le héros passe de l'effort à la joie, le burst cyan et les flocons se lisent sans cacher son visage. Mais on ne voit pas le premier frigo crème de façon reconnaissable : **TOO ressemble à une nouvelle ouverture du seul frigo visible**. À f671 le geste levé arrive en bord haut, sans que le héros soit minuscule.

**Minimum :** `story.ts:162`, positions **`[-0.5,1.7,3.1] → [-0.4,1.6,2.9]`**, visées **`[-0.4,1.0,-1.0]`**, fov **54 → 54**, durée **30**. Garder les portes en miroir, la gerbe et les flocons ; ils fonctionnent. Le recul doit rendre les deux caissons reconnaissables, pas seulement ménager une marge autour du héros.

#### Plan 20 — À corriger — f1706 / f1718 / f1729 · sheet09

**Vu :** gros arrière de tête à gauche, poignée au centre, stores très détaillés en haut, carton et bandes partielles. À f1718 le scintillement est visible dans les stores, loin du contact à comprendre. **Les mains qui scellent et le dernier trou bouché ne sont pas lisibles.** À f1729 la tête sort encore davantage à gauche. Le spectateur voit une fenêtre bricolée, mais pas l'action de scellement.

**Minimum :** `story.ts:180`, rv **`[1.0,1.65,1.65] → [1.05,1.6,1.35]`**, deux visées **`[1.35,1.30,-2.30]`**, fov **54 → 52**. Appliquer C1 avant de régler ce cadre.

`cast.ts:530` : mettre les reflets aux coordonnées réelles des bandes, **x `WIN_X0+0.1+(i%3)*0.45`**, **y `WIN_Y0+0.1+Math.floor(i/3)*(WIN_Y1-WIN_Y0-0.2)`**, **z `BACK_Z+0.11`**. `cast.ts:531`, burst GAP **`[WIN_X0+1.0,WIN_Y1-0.1,BACK_Z+0.11]`**. Une main doit rejoindre cette dernière bande dans les six frames avant GAP ; le sinus libre de `gripY` ne garantit pas le contact. Ne pas faire clignoter les stores pour représenter un collage.

### P1 — À corriger pour une lecture propre au téléphone

#### Plan 3 — À corriger — f202 / f243 / f284 · sheet00

**Vu :** f202 est une surface blanche/rose floue plein cadre : aucun visage, objet ou geste identifiable. **Ce n'est pas un flash utile visible dans ces images, c'est une entrée sans information.** À f243 et f284, le visage est au contraire grand, expressif et dégagé. Le dernier gros plan ne justifie pas de déplacer le héros simplement pour montrer ses jambes ; PLANTS reste toutefois sans preuve de pied au sol dans ces trois vues.

**Minimum pour l'entrée :** `story.ts:152`, première position **`[F1[0],1.20,F1[2]+0.30]`**, visée **`[H[0],1.45,H[2]]`**, fov **60** ; éviter l'ancienne position x `F1[0]+0.33` contre le flanc. Pour montrer aussi le planté, utiliser le `chain` complet déjà proposé : deuxième pose **`[[0.6,1.15,2.0],[H[0],0.85,H[2]],48]`**, reveal **`[[W(3,32)-20,20]]`**. Ce second mouvement est une alternative complète, pas une addition à deux déplacements concurrents. **Retirer l'idée que le visage reste masqué au milieu et à la fin : s5 le contredit.**

#### Plan 4 — À corriger — f296 / f355 / f413 · sheet01

**Vu :** à f296 les longues jambes s'identifient, mais la brume/cyan diminue le contraste des pieds sur le sol ; « les orteils reçoivent du froid » est moins clair qu'une simple nappe bleue. À f355 le minuteur est fortement coupé à droite et défocalisé ; le « 10 » est tronqué. Le visage remplit presque toute la largeur. À f413 sourire et victoire se lisent bien, même si les mains hautes sortent du champ. La teinte or accompagne la joie ; pas besoin de l'intensifier.

**Minimum :** `cast.ts:361`, approche à **0,65 m** au lieu de 0,42 ; déport droit **0,04** au lieu de 0,07 ; vertical **−0,12** au lieu de −0,07. `story.ts:208`, **DOF 4 : 2** au lieu de 12. `story.ts:154`, cadre visage **`off(H,0.4,1.45,1.7)`**, visée `off(H,0,1.42,0)`, fov **44** ; victoire **`off(H,0.65,1.25,2.35)`**, visée `off(H,0,1.1,0)`, fov **46**. Pour f296, `cast.ts:358`, brumes **0,25 / 0,18** au lieu de 0,5 / 0,4, nombres **6 / 4**. Conserver le reste : les effets ne doivent pas prendre la place du nombre.

#### Plan 5 — À corriger — f425 / f477 / f528 · sheet01

**Vu :** horloge et arcs à f425 immédiatement identifiables, même si le disque est rogné ; cela sert bien l'accélération. À f477 le thermomètre et le héros se comprennent ensemble. À f528 la réaction est grande mais le crâne/joue sont coupés à droite ; le « ! » reste associé au héros/thermomètre. La réaction de négation peut être mieux cadrée sans changer l'effet du mercure.

**Minimum :** `story.ts:156`, dernier reveal à **`W(5,64)-4`** au lieu de `W(5,65)+4`, durée **14** ; destination **`[1.0,1.55,1.2]`**, visée **`[0.45,1.45,-1.7]`**, fov **44**. `cast.ts:372`, passer de `point` à **`shrug` à `dn-2`**. Garder arcs d'horloge, mercure haut et sueur : lisibles, ils servent le beat. Les frames exactes d'UP/DOWN ne sont pas dans les trois prélèvements, donc leur effet de pic n'est pas validé ici.

#### Plan 7 — À corriger — f597 / f617 / f636 · sheet02

**Vu :** frigo et costume identifiables, effort lisible, décor de garage clair. Mais la tête et le côté gauche du héros sont coupés dans les trois vues, davantage à la fin ; sa main se perd derrière le frigo. La sueur aide l'effort sans masquer le visage. Le poids est suggéré, mais le point de traction n'est pas propre.

**Minimum :** `story.ts:160`, **`pos:[x2+0.7,1.3,2.9]`, `look:[x2-0.5,0.95,-0.2]`, fov 50**. `cast.ts:396`, tilt **−10°** pendant la traction, pour que la main cesse de dériver de sa prise. Le mode de pas lié à la distance proposé dans la première partie reste à vérifier en mouvement ; les trois vues fixes ne permettent pas de mesurer le patinage.

#### Plan 10 — À corriger — f784 / f801 / f818 · sheet04

**Vu :** le sommeil se comprend : yeux fermés, assis dans le frigo, **Zzz visibles** en haut à droite. Taille du héros correcte. En revanche des traits d'étagères passent sur les cheveux, la bouche et le torse ; une zone cyan à bord vertical traverse la moitié droite du visage et du corps. Cela donne un héros en transparence/enchâssé, plutôt qu'un personnage opaque devant ses étagères. Le blanc intérieur est très dominant ; la nuit est peu évidente hors du sommeil.

**Minimum local de profondeur :** `cast.ts:436`, **z = `F1[2]+FD/2+0.24`** au lieu de `+0.03`, à reprendre avec les positions assises corrigées de 9/11. L'acteur se place devant la face intérieure lumineuse et les étagères proches. **Ne pas désactiver l'encrage global** pour ce seul contact. Si le voile reste trop fort, `world.ts:143`, lumière intérieure de nuit **0,65** au lieu de 1,2, sans assombrir tout le personnage. Descendre les Zzz à **`1.35+0.18*ph`** (`cast.ts:438`) est seulement une marge facultative ; leur absence n'est plus un défaut retenu.

#### Plan 11 — À corriger — f830 / f859 / f887 · sheet04

**Vu :** le beurre change réellement de forme et la surprise se comprend à f859. Mais le visage est déjà contre le bord droit à f830, puis coupé à f859/f887. Traits d'étagères et zone cyan continuent de traverser le corps. À f859 le burst blanc/jaune recouvre le petit beurre pendant le prélèvement ; la flaque est pâle sur le carrelage clair à f830/f887. L'effet attire l'œil, mais l'état de matière doit rester lisible après lui.

**Minimum :** `story.ts:166`, positions **`[-0.65,1.1,1.6] → [-0.9,1.15,1.45]`**, visées **`[-1.3,0.75,-1.05] → [-1.35,0.75,-1.05]`**, fov **46 → 46**. `cast.ts:445`, même assis corrigé que 9/10, dont **z `F1[2]+FD/2+0.24`**. `cast.ts:452`, burst **0,45** au lieu de 0,8 ; ne pas agrandir la flaque pour compenser le mauvais axe. Si son contraste reste insuffisant, `fridgefx.ts:123`, remplissage du splat **`#e9bb32`** au lieu de `#f8dc5a`, en gardant le reflet clair ; cette fonction sert aussi le gag du plan 9, à vérifier ensemble.

#### Plan 13 — À corriger — f973 / f1019 / f1064 · sheet05

**Vu :** schéma et points de chaleur très lisibles au départ. À f1019 et f1064, le bas du tampon **« MADE HERE »** se confond avec les points orange du milieu. Le tampon n'a pas de fond : lettres rouges, visages orange et contours s'empilent. Le problème est visible dans l'image individuelle f1019, et devient plus gênant en miniature. Les points du haut restent clairs ; nul besoin d'agrandir tout le diagramme.

**Minimum :** `fridgefx.ts:197`, après le translate/rotate/scale du tampon et avant son contour, **`g.fillStyle="rgba(18,58,106,0.96)"; g.fillRect(-260,-80,520,160);`**. Les mêmes dimensions que son rectangle suffisent à isoler les lettres. Garder les points derrière le panneau et la rangée supérieure visible. **Ce défaut visuel remplace le précédent verdict OK du plan 13.**

#### Plan 17 — À corriger — f1380 / f1438 / f1495 · sheet07

**Vu :** grille et compresseur réellement visibles ; le mur en coupe fonctionne. À f1380/f1438, le gros rectangle rose devant le compresseur n'évoque pas clairement une prise, et le trajet électrique ne se lit pas. Les petites lignes blanches montrent une vibration, mais ne suffisent pas à représenter le courant. À f1495 les coils orangés et les ondulations sont très lisibles ; le compresseur est alors rogné en bas, ce qui n'est pas gênant une fois son rôle établi. Pas d'effet excessif devant la grille sur ces trois images.

**Minimum :** `cast.ts:491`, départ de courant **`sk.z=BACK_Z-0.06`**, au lieu de `+0.04` ; glint `cast.ts:498` à **`sk[2]-0.02`**, côté caméra. Conserver les pulses de taille **0,22** mais placer leur départ devant la plaque, pas derrière. Si le rectangle reste ambigu, rendre d'abord la fiche et le câble dégagés depuis ce point de vue ; agrandir encore un halo ne ferait pas reconnaître une prise. Les prélèvements f1438/f1495 encadrent ELECTRICITY@1442 sans montrer son pic : **ne pas conclure que les pulses n'existent pas**.

#### Plan 18 — À corriger — f1507 / f1551 / f1594 · sheet08

**Vu :** les deux couleurs d'appareils se comprennent au début, avec l'appareil vert très coupé à droite. Le billet et le portefeuille se voient à f1551. À f1594, le visage dépité et la sueur sont clairs mais le front/côté gauche et le portefeuille débordent ; la réaction est trop serrée. Les façades restent crème et menthe : l'idée « deux radiateurs » ne vient pas de leur transformation visible. Le gros plan n'est pas délavé ; c'est surtout un problème de marge et de verdict sur les objets.

**Minimum :** `story.ts:177`, z initial **2,4**, fov initial **54** ; destination **`[0.2,1.55,1.65]`**, au lieu de `[0.2,1.55,0.9]`. Garder billets et sueur. Pour le verdict HEATERS, `world.ts:126–143`, corps réinitialisés **`#f3e8cc` / `#9fdcc4`**, puis **`#f0835b` / `#e98b62`** en base18 après **`wl(192)-2`**, via `setBody()` existant. Cette teinte remplace l'illusion de façades rouges produite par des halos placés derrière elles.

#### Plan 21 — À corriger — f1741 / f1765 / f1788 · sheet09

**Vu :** « chaleur qui part dehors » se comprend grâce à la grosse flèche et aux ondulations. En revanche le montage/grille est coupé à droite aux trois prélèvements : sa source est moins évidente que le grand carton à flèche imprimée. À f1765, une grosse étoile blanche/or semble flotter en haut à gauche, séparée de la grille. Les effets sont lisibles, mais l'appareil qui justifie leur origine n'est pas assez montré.

**Minimum :** C1, puis `story.ts:182`, visées **`[1.45,1.5,BACK_Z] → [1.45,1.7,BACK_Z]`**, fov **50** aux deux poses, positions conservées. `cast.ts:539`, burst **0,7** au lieu de 1,4, ancré à **`[cx,1.7,cz-0.2]`** au lieu de `[cx+0.9,2.6,cz-0.7]`. Garder flèche et ondulations : elles expliquent bien la direction une fois la source cadrée. La copie arrière du scotch proposée au plan 21 initial reste utile au gag suivant.

#### Plan 22 — À corriger — f1800 / f1879 / f1958 · sheet10

**Vu :** à f1800 le héros est coupé à gauche et le grand burst jaune/blanc arrive sur sa tête : fierté et confettis sont concurrencés par l'effet. À f1879/f1958, corps et ampoule sont entiers mais petits ; une grande partie de la moitié basse est du gazon. La clim propre est coupée à gauche, le montage affreux à droite. Le dernier sourire devient petit pour le téléphone ; le « ! » au-dessus du carton ne remplace pas une comparaison nette des deux objets. La couleur est franche, sans manque général de contraste.

**Minimum :** après C1, `story.ts:184`, poses **`[[2.5,1.55,-7.0],[2.3,1.35,-3.0],46]`**, **`[[2.8,2.0,-11.0],[2.7,1.35,-3.0],54]`**, **`[[2.3,1.8,-8.2],[1.95,1.35,-2.9],50]`**. Montrer brièvement les deux machines, puis se rapprocher du propriétaire et du montage sur UGLIEST. **`cast.ts:548` : supprimer le burst initial**, puisque confettis et vignette Congratulations existent déjà ; c'est plus court que créer un autre effet pour réparer le masque. Garder ampoule et dernier geste. Le changement de pose sur UGLIEST proposé au plan 22 initial reste pertinent, mais sa durée ne se mesure pas sur ces trois images seules.

### P2 — Détail comique à dégager

#### Plan 2 — À corriger — f95 / f143 / f190 · sheet00

**Vu :** à f95, montant au milieu du soleil ; à f143, soleil à droite en partie coupé. Stores et horloge dominent le cadre. La canicule reste compréhensible grâce au soleil et aux ondulations, mais son visage comique se perd. **À f190 le gag OVEN fonctionne** : visage « cuit » avec spirales, journal, cadre de four et lumière chaude immédiatement lisibles. L'overlay encadre le visage sans le masquer ; le journal coupe seulement un côté de la joue.

**Minimum :** la suppression du montant central dans **C1 (`kitchen.ts:187`)** suffit à son obstacle principal. Si cette correction commune est différée, `cast.ts:322`, **`sx=3.2`** au lieu de 2,6. Ne pas cumuler les deux par réflexe. Garder le cadre OVEN et sa force actuels ; pas de bloom ni de flash supplémentaires. La frame f143 montre un prélèvement pendant le mouvement : sa coupe du soleil ne suffit pas à condamner le reveal lui-même.

### OK sur les images fournies — conserver

#### Plan 6 — OK — f540 / f563 / f585 · sheet02

Visage et intentions lisibles, chiffres 1 puis 2 gros et contrastés, sourire d'idée clair. Le personnage ne devient pas minuscule ; la tête arrive près du bord droit à f585 sans enlever l'information principale. La chaleur du fond reste derrière. Le doigt/main est moins évident que le chiffre, mais ce dernier porte correctement l'idée de quantité. **Correctif : aucun nécessaire pour ces images** (`story.ts:158`, `cast.ts:382–391` à conserver). Pas besoin d'un effet de plus.

#### Plan 14 — OK — f1076 / f1120 / f1163 · sheet06

Schéma en entier, points prélevés, lumière parcourant le circuit, coils qui rougissent et libellé « OUT THE BACK » lisibles. Les brillances servent le trajet et n'écrasent pas les traits ; aucune porte ou brume ne gêne. Le petit « PUMP » n'est pas indispensable à la compréhension au téléphone. **Correctif de cadrage : aucun** (`cast.ts:472`, `story.ts:170`, `fridgefx.ts:173–198` à conserver). Le recalage `k14` de la première partie reste une proposition de synchronisation à contrôler avec la voix, pas un défaut de cadre observé ici.

#### Plan 15 — OK — f1175 / f1226 / f1276 · sheet06

À f1175, frontière de cuisine encore faible et points partiellement aux bords : phase d'installation. À f1226, pièce et porte ouverte deviennent claires. À f1276, grande boucle jaune et « STILL IN HERE! » se lisent, avec contraste suffisant. La porte oblique traverse le petit schéma, mais ni la frontière de pièce ni le résultat de la boucle ne disparaissent. **Correctif : aucun nécessaire** (`story.ts:171`, `fridgefx.ts:159–199` à conserver). Ne pas renforcer toutes les lueurs ; la hiérarchie fonctionne à la fin du plan.

### Bilan s5 et limites de cette vérification

**18 plans à corriger, 3 OK sur les trois images fournies.** Cela ne signifie pas 18 plans ratés de bout en bout : plusieurs corrections sont locales — minuteur, bord de tête, texte du tampon, entrée blanche — et des moments fonctionnent déjà très bien.

L'ordre de travail confirmé par ces images est : **19**, puis **9/12/16/8/20**, puis les autres cadrages et superpositions. C1 règle la géométrie commune de la fenêtre avant toute tentative de sauver les plans 20–22 par la caméra. Les effets qui marchent déjà — ouverture cyan du vert, arcs d'horloge, chiffres 1/2, circuit brillant, grande boucle — sont à conserver.

**Contrôle visuel réellement fait :** cadrage et aspect du post-traitement sur les onze planches à jour et les dix fichiers individuels cités. **Non contrôlé :** lecture du film en mouvement, durée réelle des masques, animation entre les prélèvements, impacts intermédiaires, synchronisation audio, sous-titres finaux et résultat des correctifs. Les phrases de portée de la première revue qui excluaient tout examen de rendu fixe sont désormais dépassées par cette section.

Seul `codex_review_code1.md` est mis à jour. Aucun code, voix, script ou image modifié ; aucun rendu lancé. Les défauts décrits comme « vus » sont présents dans s5 ; les valeurs de correction restent à vérifier après application, en particulier les contacts du balai et la poussée du plan 19.


## Vérifié sur les planches s7

### Portée et verdict actuel

**Cette section remplace les verdicts visuels s5 pour l'état s7.** Les anciennes propositions restent un historique ; ne pas les réappliquer aux plans désormais corrigés. Revue du 9 novembre 2026, sur les onze planches **sheet00 à sheet10, toutes ouvertes et examinées**. Les prélèvements couvrent les plans 2 à 22 ; les trois vues supplémentaires du plan 19 ont aussi été examinées.

Vues individuelles ouvertes pour trancher les contacts et les masques : **f355, f728, f772, f818, f961, f1328, f1615, f1650, f1665, f1680, f1718, f1879, f1958**. La comparaison s5 s'appuie sur les observations déjà consignées dans la section précédente. Les lignes ci-dessous correspondent au code lu pendant cette revue, dans **~/remotion-shorts/src/videos/fridge/**.

**13 plans OK sur les images fixes ; 8 encore à corriger.** « OK » signifie que l'information principale se lit dans les prélèvements, à une taille de téléphone. Cela ne valide ni les gestes entre ces images, ni la synchronisation avec la voix. Aucun rendu lancé ; aucun correctif appliqué.

| Gravité | Plans | Ce qui empêche encore la lecture |
|---|---|---|
| P0 — gag ou geste principal incomplet | 9, 19, 20 | Pied dans le beurre invisible ; fiche détachée de la main et poussée sans contact ; scotch posé sur les stores, sans main au raccord. |
| P1 — masque ou cadrage à corriger | 10, 11, 12, 16, 22 | Visage derrière les bacs ou hors champ ; réaction derrière la cuisinière ; balai détaché de la main ; comparaison extérieure encore coupée. |
| OK sur les prélèvements | 2, 3, 4, 5, 6, 7, 8, 13, 14, 15, 17, 18, 21 | Les recadrages et réductions d'effets rendent l'information principale visible. Conserver ces acquis. |

Les valeurs proposées ont deux niveaux de preuve : **vu dans s7** pour les défauts ; **calculé en projection** pour les contacts fiche/main, balai/main et main/scotch. Ces calculs utilisent la caméra Three à 9:16 et le dessin de la carte acteur, sans rendu. Les nouvelles caméras et les changements de dessin restent des propositions à contrôler à l'image.

### Plan par plan, dans l'ordre du film

#### Plan 2 — OK — corrigé depuis s5 — f95 / f143 / f190 · sheet00

Le montant ne traverse plus le visage du soleil à f95. La canicule se lit avant le passage au gag du four. À f143, la coupe du soleil intervient pendant le déplacement vers le héros ; elle n'efface plus le reveal initial. À f190, visage cuit, spirales, journal et cadre OVEN sont clairs. La vignette chaude accompagne l'idée sans blanchir les traits.

**Minimum : aucun changement.** Conserver la fenêtre sans montant central, story.ts:150 et l'overlay de Bridge.tsx. Ne pas ajouter le déplacement du soleil proposé comme solution de repli dans s5.

#### Plan 3 — OK — corrigé depuis s5 — f202 / f243 / f284 · sheet00

L'entrée ne présente plus le vide blanc problématique de s5 : le visage est identifiable dès f202, dans une vue assumée depuis le frigo. Le premier plan des étagères donne ce point de vue, sans cacher les yeux. À f243, le geste des bras se détache ; à f284, le héros et ses pieds sont visibles. L'ouverture froide ne couvre pas le visage.

**Minimum : aucun changement de cadre ou d'effet.** Conserver story.ts:152. L'animatic devra montrer que la main précède réellement l'ouverture de porte ; trois images ne permettent pas de valider ce contact.

#### Plan 4 — OK — corrigé depuis s5 — f296 / f355 / f413 · sheet01

À f296, les pieds se distinguent du sol et la combinaison flocons/scintillements indique le froid sur les orteils. Le voile ne les efface plus. À f355, le « 10 » est entier, gros et immédiatement lisible ; le sourire reste dégagé. À f413, la joie est comprise par les bras et le visage. Le haut du « ! » approche/sort du bord : ce signe est secondaire, puisque le jeu exprime déjà la réussite.

**Minimum : conserver story.ts:154 et les nouveaux effets sur les pieds.** Le minuteur reste présenté comme une icône devant le buste, plutôt que comme un objet clairement tenu ; cela n'empêche pas la lecture des dix secondes. Ne pas grossir les flocons ni la gerbe. Le contrôle en mouvement doit vérifier qu'ils ne forment pas une nappe blanche continue sur les pieds.

#### Plan 5 — OK — corrigé depuis s5 — f425 / f477 / f528 · sheet01

Horloge bien isolée au départ ; héros et thermomètre lisibles à f477. À f528, la réaction dispose enfin d'un visage entier et d'espace pour le geste. Le décor chaud n'avale pas le thermomètre. Le changement d'échelle et de pose suffit à casser l'attente.

**Minimum : aucun changement.** Conserver les quatre cadrages de story.ts:156. Contrôler seulement le moment UP/DOWN avec la voix dans l'animatic.

#### Plan 6 — OK — conservé depuis s5 — f540 / f563 / f585 · sheet02

Les chiffres 1 et 2, le sourire et le changement d'intention restent lisibles. Le héros est grand ; le dernier cadre est serré à droite mais conserve l'expression nécessaire. Les effets n'entrent pas en concurrence avec le visage.

**Minimum : aucun changement**, story.ts:158 et cast.ts, case 6.

#### Plan 7 — OK sur les fixes — corrigé depuis s5 — f597 / f617 / f636 · sheet02

Le héros a retrouvé sa silhouette entière. Le frigo reste assez grand et identifiable ; son bord droit peut sortir du cadre sans perdre l'idée de l'appareil tiré. La direction de l'effort se comprend et la zone des mains est mieux placée que dans s5. Pas de brume opaque sur le personnage.

**Minimum : conserver le suivi de story.ts:160.** Réserve précise pour l'animatic : vérifier les appuis pendant le déplacement, car le déplacement du corps ne prouve pas une marche convaincante. Ne pas valider une traction à partir des seuls traits d'effort.

#### Plan 8 — OK — corrigé depuis s5 — f648 / f660 / f671 · sheet03

Les deux appareils sont simultanément identifiables ; le second n'est plus réduit à un fragment hors champ. Le héros garde une taille utile entre eux. L'ouverture cyan et les flocons sont visibles, avec un visage dégagé. Le voile reste principalement bas.

**Minimum : aucun changement**, story.ts:162 et intensités actuelles de cast.ts, case 8. Le plan peut porter l'idée « deux frigos » sans particules supplémentaires.

#### Plan 9 — À corriger · P0 — partiellement corrigé depuis s5 — f683 / f728 / f772 · sheet03

**Corrigé :** à f683, les deux congélateurs se lisent. La fin à f772 contient mieux la tête et le corps. **Reste :** le spectateur voit le beurre à gauche et un pied bleu à droite, mais pas le pied qui écrase le beurre. Le buste et les bacs occultent précisément le contact du gag. La gerbe jaune indique un événement sans en montrer la cause. À f728, le héros est encore dressé avec les pieds en suspension et le haut des cheveux coupé : cette seule image peut appartenir au saut, mais elle ne prouve pas une montée avec prise et appui.

La géométrie du pied gauche est proche du beurre : à f772, leurs centres projetés sont environ **(235,1310)** et **(233,1277)** en 1080×1920. Le principal problème est donc aussi l'ordre de peinture : les pieds du mode sit sont dessinés avant le torse opaque dans toon.ts:547–551. Déplacer encore tout le personnage en x ne règle pas cela.

**Minimum commun aux plans 9–11 :**

- **toon.ts:800**, après la remise à zéro de p.rot, redessiner seulement les deux semelles du mode sit, avec le même footStroke, footW et footCol que ligne 551. Réutiliser les coordonnées existantes : pour side = −1 / +1, f = [300 + side × 44 × u, 975 − 8 × u], du point [f.x − side × 2 × u, f.y] au point [f.x + side × 12 × u, f.y − 5 × u]. Garder les jambes à leur place dans l'ordre de dessin. Cela fait réapparaître la semelle utile sans inventer une nouvelle pose.
- **cast.ts:421**, fin de l'assise : **0.44 − 0.08 × K(u,bt−6,6)** au lieu de 0.40 − 0.08 × K(...). Dans les plans 10 et 11, lignes **437 et 446**, mettre **y = 0.36** au lieu de 0.32. Les quatre centimètres relèvent le centre de la semelle jusqu'à la zone du beurre ; conserver x = −1.39 et z = −0.90. Ces valeurs constituent un ensemble avec le recadrage suivant.
- **story.ts:164**, troisième pose : **position [0,1.5,1.4], visée [−1.4,0.9,−0.9], fov 48**. Elle propose une vue plus haute, depuis la droite du héros, pour voir au-dessus du bac plutôt que sous son bord. Conserver la première pose large réussie.

À vérifier après application : **une semelle réellement visible sur le jaune**, puis la réaction de dégoût. Si le bac masque encore cette jonction, corriger son angle/son cadrage avant d'ajouter une gerbe. La validité physique du passage debout → assis reste à vérifier dans l'animatic.

#### Plan 10 — À corriger · P1 — défaut restant, coupe latérale accentuée — f784 / f801 / f818 · sheet04

Le sommeil et les Zzz se comprennent, mais le visage est encore amputé sur la gauche à f818. Un bac de porte traverse la joue et le buste. Le pied droit isolé fait apparaître le corps comme un assemblage de morceaux ; le pied utile reste absent. Le récent déplacement de la racine a amélioré son placement dans le frigo, mais la caméra de ce plan vise encore l'ancien centre : elle n'a pas suivi cette correction.

**Minimum :** appliquer le correctif d'assise commun du plan 9. Puis **story.ts:165**, remplacer les positions par **[0,1.45,1.8] → [−0.2,1.4,1.6]**, viser **[−1.4,1.0,−0.9] aux deux extrémités**, **fov 48 → 48**. Garder l'intervalle 0,40 de rv. Le recul récupère la tête ; la hauteur vise à dégager la joue du bac. Conserver les Zzz à leur taille actuelle. La nuit reste relativement claire, mais les yeux fermés et les Zzz portent suffisamment l'information sur ces fixes ; pas de baisse globale de lumière recommandée ici.

#### Plan 11 — À corriger · P1 — partiellement corrigé depuis s5 — f830 / f859 / f887 · sheet04

**Corrigé :** la tête rentre mieux ; la réaction finale change réellement, et le sursaut jaune est moins envahissant. **Reste :** le bac supérieur barre toujours le bas de la joue/bouche ; le bac inférieur et le torse cachent le pied dans le beurre. À f859, l'effet attire vers le jaune mais ne révèle toujours pas le contact. La flaque au sol se lit mieux que la fonte sous le pied.

**Minimum :** même correction de semelles/hauteur que le plan 9 ; garder le wave et le tint déjà ajoutés. **story.ts:166**, positions **[0,1.55,1.8] → [−0.2,1.5,1.6]**, visées **[−1.4,0.9,−0.9] aux deux extrémités**, **fov 48 → 48** ; garder le déclenchement W(11,107)−10 et sa durée 18. Ne pas remettre la grosse gerbe de s5. L'objectif est de voir le jaune, la semelle, puis la bouche de dégoût dans le même enchaînement.

#### Plan 12 — À corriger · P1 — grille corrigée, réaction encore masquée — f899 / f930 / f961 · sheet05

Le nouvel axe arrière est **pertinent et à conserver** : f930 et surtout f961 montrent une vraie grille chaude, entière, avec des ondulations lisibles. La proposition antérieure qui montrait surtout la cuisinière est abandonnée. Le problème restant est distinct : à f961, le héros est coupé à gauche, son bas est derrière le meuble, et les contours de la cuisinière traversent sa face. La bouche surprise existe, mais sa réaction se lit moins bien que l'appareil.

**Minimum sans déplacer le décor ni refaire l'axe arrière : story.ts:168**, conserver la chaîne actuelle jusqu'à **W(12,116)+7, soit f951**, puis **couper vers la première pose déjà existante** : position **[0.45,1.45,0.3]**, visée **[−0.7,1.3,−1.4]**, **fov 44, roll 0**. Garder ce retour jusqu'à la fin du plan. La grille a alors été montrée avant et au début de HOTTER ; le court retour frontal révèle la réaction déjà jouée dans cast.ts:459–465, sans téléporter le héros à travers le frigo. C'est une proposition de coupe de réaction, à juger en mouvement : ne pas interpoler le retour à travers l'appareil. Pas de renforcement du halo ou de l'étoile.

#### Plan 13 — OK — corrigé depuis s5 — f973 / f1019 / f1064 · sheet05

Le tampon possède désormais une masse sombre et son inscription se détache des points du schéma. À f1064, on distingue le résultat du tampon et la réserve de points. Le flash d'entrée accompagne la transition sans faire disparaître durablement le dessin.

**Minimum : aucun changement**, conserver le tampon rempli et les valeurs actuelles de fridgefx.ts. Le mouvement doit encore confirmer un temps de lecture suffisant après l'impact.

#### Plan 14 — OK — conservé depuis s5 — f1076 / f1120 / f1163 · sheet06

Circuit, prélèvement, dos chaud et « OUT THE BACK » restent lisibles. Les points lumineux servent le trajet plutôt que de remplacer le dessin. Aucun héros n'est nécessaire dans cet insert explicatif.

**Minimum : aucun changement de cadre ou d'intensité.** Le recalage sur les mots reste un contrôle audio/animatic, pas un défaut démontré par ces images.

#### Plan 15 — OK — conservé depuis s5 — f1175 / f1226 / f1276 · sheet06

L'installation est faible au début, puis la cuisine devient claire. La grande boucle jaune et « STILL IN HERE! » se lisent à f1276. L'ouverture de porte oblique reste secondaire devant cette boucle. Le résultat pédagogique est visible sans surcharge supplémentaire.

**Minimum : aucun changement.** Conserver l'apparition actuelle ; vérifier en lecture continue que la phase claire tient assez longtemps.

#### Plan 16 — À corriger · P1 — cadrage corrigé, contact du balai encore faux — f1288 / f1328 / f1368 · sheet07

Le héros reste entier, les portes ne coupent plus l'action et la pose fière finale est visible. Le tas et son déplacement se distinguent du damier. **À f1328, la main noire flotte néanmoins à côté du manche** ; le balai lui-même paraît haut par rapport au sol. Ce n'est plus un problème de caméra. Le haut du « ! » final est secondairement coupé ; la pose suffit à exprimer la fierté.

**Minimum, une seule position : cast.ts:483**, centre du balai **[px−0.10,0.31,z−0.08]** au lieu de [px−0.20,0.55,z+0.05]. Conserver **largeur 0.36, hauteur 0.90, rotation −0.55**, ainsi que la pose du héros et la caméra actuelles. Mesure sans rendu : le point du manche de dessin (100,190) se projette vers (880,1175), pour une main vers (876,1176) à f1328 ; l'écart actuel est nettement visible. À f1288, l'écart calculé reste inférieur à dix pixels sur 1080. Le balai descend aussi vers le sol. Recontrôler l'ensemble du balayage, notamment la courte sortie du balai après l'arrêt ; ce réglage local ne valide pas toute sa trajectoire.

#### Plan 17 — OK sur les fixes — corrigé depuis s5 — f1380 / f1438 / f1495 · sheet07

Le compresseur et la grille arrière sont exposés. À f1438, le pulse cyan est enfin du côté visible de la plaque, et les dernières images lisent bien la chaleur ajoutée. La plaque rectangulaire reste sommaire comme prise électrique ; elle n'empêche plus le pulse d'être vu. Le trajet continu prise → câble → compresseur devra être confirmé en mouvement.

**Minimum : conserver la coupe et le placement sk de cast.ts:492/499.** Pas de flash de plus : il effacerait le petit câble. La lisibilité de l'alimentation est ici validée comme intention visuelle, pas comme trajet animé complet.

#### Plan 18 — OK — corrigé depuis s5 — f1507 / f1551 / f1594 · sheet08

Les deux appareils apparaissent ensemble. Le portefeuille/billet se détache, puis la réaction au prix conserve les yeux et la bouche dans le cadre. Le punch final est serré, avec des mains aux limites, mais l'information portée par le visage et la couleur rouge des appareils reste visible. La chaleur ne produit plus le même conflit avec la silhouette que dans s5.

**Minimum : aucun changement**, story.ts:177 et coloration actuelle de world.ts:145. Garder les deux frigos dans la première partie plutôt que de rapprocher encore le héros.

#### Plan 19 — À corriger · P0 — ligne de vue corrigée, nouveaux gestes non raccordés — f1606 / f1615 / f1650 / f1665 / f1680 / f1694 · sheets08–09

Le spare garé à droite libère effectivement le champ : la scène principale n'est plus avalée par sa porte. La fenêtre et le premier frigo se retrouvent, puis le sourire final est visible à f1694. Cette amélioration est réelle. En revanche, les vues supplémentaires révèlent trois problèmes d'action :

1. **Débranchement, f1615 :** fiche blanche près du short, main noire posée beaucoup plus à droite sur le flanc du spare. On voit un objet monter, pas une fiche arrachée par la main. Mesure actuelle : environ **(588,890) pour la main contre (211,1040) pour la fiche** en 1080×1920. À f1606, le bas du geste est également difficile à relier au corps.
2. **Prise/poussée, f1650 :** le frigo incliné coupe une partie du visage. **À f1665 et f1680, les mains sont sous l'appareil, sans contact.** Le frigo paraît porté par l'animation plutôt que poussé par le personnage. Les sueurs et traits de vitesse ne corrigent pas cette absence.
3. **Fermeture du premier frigo :** dans le code, sa fermeture finit vers f1633, alors que la course de 12 frames arrive vers f1638. Ce détail est un risque de raccord déduit du code, pas un geste vu entre les prélèvements : la porte risque de se fermer avant son arrivée.

**Minimum pour le débranchement — valeurs couplées, sans déplacer le spare :**

- **cast.ts:521**, multiprise **[2.05,0.03,−1.10]**.
- **cast.ts:523**, fiche **[strip.x, 0.02 + 0.72 × out1, strip.z]**, au lieu de sa dérive latérale vers la gauche.
- **cast.ts:525**, héros **[1.56,0,−1.42]**, **tilt 0** pendant cette prise ; conserver **gripY = 2.3 − 1.5 × out1**.
- **cast.ts:532**, départ p0 de la course **[1.56,0,−1.42]** également, pour ne pas provoquer de saut de position.
- **story.ts:181–182**, garder la position initiale [0,1.4,1], viser **[1.85,0.8,−1.1]**, **fov initial 54** ; retourner **fov 54** pendant toute la transition, puisque l'arrivée actuelle vaut déjà 54.

Cette combinaison a été projetée sans rendu : à f1615, main ≈ (627,975), fiche ≈ (636,979) ; au début f1606, main ≈ (622,1408), fiche ≈ (630,1402). Elle raccorde la montée de la fiche au geste déjà disponible et récupère le visage dans le champ. Conserver l'extinction et le petit puff ; ne pas agrandir ce puff sur la main.

**Minimum pour la poussée — réutiliser la pose qui existe déjà :** cast.ts:531–533, remplacer seulement le jeu de face en grip, entre la prise et wn, par **person() en vue side, mode push, pose 1, tilt 0**, avec les jambes de poussée et la cible **SideOpts.hand** déjà disponibles dans toon.ts:827–834 et 914–924. Garder le parcours et le suivi global actuels. Une simple nouvelle constante gripY ne peut pas suivre la rotation et la translation du frigo.

Pour donner à cette cible une valeur précise plutôt qu'un « rapprocher les mains » : prendre sur le frigo le point local **[−0.20,1.76,FD/2+0.03]**, transformé par sa matrice réelle de world.ts. Avec θ = π/2 × lift, cela donne dans le repère actuel :

**C = [fx1 − 0.20 cosθ − 0.87 sinθ, 1.37 lift − 0.20 sinθ + 1.76 cosθ, fz1 + FD/2 + 0.03].**

La cible monte donc de la prise sur l'appareil debout vers son extrémité gauche lorsqu'il est couché ; elle ne reste pas à y ≈ 0.65 sous la caisse. Dans cast.ts:531, proposer **push.x = fx1 − 0.80 − 0.68 × lift** pour dégager davantage le visage du bord gauche ; conserver la composante z actuelle. Convertir la projection de C vers les coordonnées de la carte 600×1000 et la passer à **hand**. Utiliser le rayon caméra→C intersecté avec le plan vertical de la carte, puis les unités **SU × scale** : x dessin = 300 + déplacement horizontal/SU/scale, y dessin = 975 − hauteur/SU/scale. Cela tient compte de la perspective ; passer directement [C.x,C.y] à hand serait incorrect. Contrôler que cette cible reste dans la carte, sans la clamper au bord.

Il s'agit du changement local complet de la prise, avec une pose déjà codée ; aucune nouvelle mécanique d'animation n'est nécessaire. **Cette solution de poussée n'a pas été rendue ni validée par silhouette** : elle devra montrer les deux mains au bord et la tête dégagée, spécialement à f1650. Garder le cheer final actuel après wn.

Enfin **world.ts:141**, déclencher la fermeture du premier frigo avec **smoothK(u,sv−7,5)** au lieu de sv−16 : arrivée, contact, claquement, puis début de la poussée vers f1642. L'animatic doit confirmer cette succession. Garder le spare garé à [2.6,0,−0.5] et le passage suivi ; l'ancien découpage s5 n'est plus la base.

#### Plan 20 — À corriger · P0 — cadrage corrigé, étanchéité encore illisible — f1706 / f1718 / f1729 · sheet09

Le héros de dos, le frigo couché et la fenêtre sont enfin dans une vue exploitable. Le nouveau cadre n'est plus le problème principal. **Les bandes supérieures se dessinent sur les stores**, au lieu d'exprimer une fermeture du jour autour de l'appareil. Les mains restent basses/derrière le frigo ; à f1718, aucune main ne touche la bande qui scintille en haut. On comprend des bandes qui apparaissent, pas « il bouche le trou ». La gerbe finale ponctue une zone sans geste visible.

**Minimum en réutilisant la dernière bande et la pose existante :**

- **world.ts, près de 167**, affecter à chaque frame **k.blinds.visible = base < 19**. Le store est remonté pour l'installation ; les bandes retrouvent un fond de carton et de cadre. Conserver les géométries et la fenêtre corrigée.
- **world.ts:168**, au plan 20, rendre les cinq premières bandes déjà visibles et garder seulement la dernière à poser : **t.visible = i < 5 || u >= wl(210)**. Cette seconde de film montre alors la fin du colmatage, avec un contact unique assez grand pour se lire.
- **cast.ts:545**, héros **[0.87,0,−1.55]**, toujours back:true, pose grip, poseK 1 ; **tilt 0** et **gripY = 0.2 − 1.97 × K(u,gp−6,6)**. La main monte jusqu'à la dernière bande, au lieu d'osciller à hauteur du frigo.
- **cast.ts:546**, remplacer les six scintillements automatiques par celui de la dernière bande, à **gp−2**, centre **[WIN_X0+1,WIN_Y1−0.1,BACK_Z+0.11]**, taille **0.16**, durée **8**. Conserver le burst de la ligne 547 seulement s'il laisse le contact visible.

À gp, ce réglage donne par projection une main proche de **(622,535)** pour une bande proche de **(620,534)**, en 1080×1920. Ce rapprochement est calculé, pas rendu. Vérifier la main devant le cadre après application, et une brève tenue du geste après le contact. Conserver la caméra actuelle story.ts:183 : reculer encore réduirait le geste utile.

#### Plan 21 — OK — corrigé depuis s5 — f1741 / f1765 / f1788 · sheet10

Le dos du frigo est maintenant entier dans l'ouverture ; le montant a disparu et la plante ne gêne plus. La source chaude reste identifiable sous l'étoile réduite. La grosse flèche orange sort du bon ensemble et porte clairement « chaleur dehors ». Elle n'avale plus l'origine du phénomène.

**Minimum : aucun changement.** Conserver C1, story.ts:185 et la taille actuelle de l'étoile de cast.ts, case 21. Une flèche encore plus grande ou plus lumineuse nuirait à la lecture de la grille.

#### Plan 22 — À corriger · P1 — fortement amélioré, comparaison encore coupée — f1800 / f1879 / f1958 · sheet10

**Corrigé :** pas de grand flash initial devant le héros à f1800 ; le montage de fenêtre est mieux situé. Le recul intermédiaire établit l'extérieur et le retour final récupère un héros d'une taille utile. **Reste :** à f1879, la clim propre du voisin est coupée par le bord gauche, avec sa face utile mal exposée ; à f1958, l'extrémité droite de l'installation bricolée touche/sort du cadre. Le plan large rend volontairement le héros petit ; cela peut servir la comparaison, à condition de voir les deux appareils en entier au moins une fois. C'est encore trop juste pour comparer immédiatement « clim normale / frigo horrible ».

**Minimum : story.ts:187**, conserver positions, visées et durées ; modifier seulement le **fov de la deuxième pose, 54 → 58**, puis celui de la **troisième, 50 → 54**. La première reste à 46. Le premier élargissement récupère le bord de la clim sans déplacer le centre de comparaison ; le second donne une marge à l'installation lors du retour final. Ne pas recentrer tout le plan sur le héros, ce qui reperdrait le voisin. Ces deux fov sont des propositions de marge à vérifier avec l'orbite effectivement ajoutée par camAt, pas une validation par nouvelle image.

Le jeu final reste à contrôler dans l'animatic : f1879→f1958 change d'échelle, mais ces deux fixes ne prouvent pas une nouvelle pose comique sur UGLIEST. Réutiliser une expression/pose existante si cette tenue paraît figée en lecture ; ne pas ajouter des confettis pour remplacer le jeu.

### Dynamisme et prochain contrôle en mouvement

Les corrections s7 ont surtout amélioré la hiérarchie : le « 10 », les deux frigos, la grille chaude, le tampon, le pulse électrique et la flèche extérieure disposent maintenant d'une image lisible. Les flocons sur les pieds apportent bien l'information demandée au plan 4. Les halos réduits laissent davantage de traits du personnage et des appareils. **Aucun ajout global d'effets n'est justifié par ces planches.**

Les effets qui restent sans action visible sont localisés : beurre sans semelle visible au plan 9, vitesse/sueur sans prise sur l'appareil au plan 19, brillance sans main au raccord au plan 20. Le correctif doit d'abord rendre ce contact visible. Les trois prélèvements par plan ne permettent pas d'affirmer qu'un effet manque exactement sur un mot fort : un impact de huit frames peut tomber entre deux échantillons. Les synchronisations et durées signalées dans la première analyse ne sont donc ni toutes confirmées, ni toutes annulées par s7.

Pour l'animatic complet, examiner en priorité : ouverture avec prise au plan 3 ; entrée dans le frigo et pied→beurre→dégoût aux plans 9–11 ; coupe grille→réaction au plan 12 ; main→manche→sol au plan 16 ; fiche→extinction→claquement→course→prise→poussée→fenêtre au plan 19 ; main→bande→tenue au plan 20. Vérifier ensuite les reprises de pose sur les tenues longues et la lisibilité de la comparaison finale. Une silhouette qui reste plus de deux secondes dans la même intention doit recevoir une vraie évolution de jeu, pas seulement une caméra ou une particule.

**Ordre de correction recommandé : 19 et 20, puis le correctif commun 9–11, puis 16, 12 et 22.** Les autres cadrages s7 sont à conserver pour éviter de rouvrir les défauts déjà réglés.

**Limites :** pas de visionnage continu, ni d'écoute de la voix/SFX, ni de validation du flou pendant les mouvements rapides. Les coordonnées proposées corrigent les problèmes décrits ; leur résultat visuel complet, surtout la poussée et les semelles, doit être contrôlé après application. Seul ce document a été complété ; aucun code, voix, script ou image modifié et aucun rendu lancé.

