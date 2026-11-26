# PLAN — He Heated His Kitchen With an Open Fridge (v1, 2026-11-09)

Voix : prise I finale (`voice/words.json`, 65,1 s ; dernier mot 64,5 s). Frames à 30 i/s, « w » = indice du mot (liste dans `words_index.txt`).
Composition Remotion : `FridgeShort` (`~/remotion-shorts/src/videos/fridge/`, copie de `fram_fx`).
Règles appliquées : DENSITY (images, caméra jamais fixe, orbit(), punch zooms, effets sur les mots forts, 3 canaux par plan), hook visuel, STAGING (jeu, préparation → contact → résultat → réaction).

## Lieux et lumières (8 regards)
| Lieu | Lumière | Palette | Ce qui l'identifie |
|---|---|---|---|
| KITCHEN jour canicule | `heat` : soleil bas latéral, ombre des stores vénitiens en bandes sur les murs | jaune moutarde, carrelage menthe, frigo crème, rideaux orange | petite cuisine pleine : frigo rétro crème, cuisinière + four, plan de travail, évier, fenêtre à stores, thermomètre mural, horloge, ventilateur cassé, plante qui fane |
| GARAGE | `lamp` sombre + rais de lumière poussiéreux par une lucarne | gris-bleu, rouille, vieux frigo vert menthe | étagères, pots de peinture, vélo, bâche sur le frigo |
| KITCHEN nuit | `night` : bleu profond, lumière froide des frigos ouverts (locale) + lueur orange des grilles arrière | bleu nuit / cyan / orange | lune dans la fenêtre qui traverse (accéléré) |
| KITCHEN aube | `golden` matin | pêche, or | soleil qui se lève par la fenêtre, vapeur |
| X-RAY (insert) | carte plein cadre, style plan bleu | bleu nuit, lignes blanches, chaleur rouge, flèches jaunes | coupe du frigo, tuyaux, compresseur, grille |
| SOL vue de dessus (insert 3D) | jour | carrelage damier | balai, miettes |
| PRISE / COMPTEUR | `lamp` | prise, câble, compteur à disque | étincelle, lumière qui court dans le câble |
| EXTÉRIEUR | `day` ciel bleu saturé | façade jaune, volets bleus, haie, maison voisine avec vraie clim | frigo qui dépasse de la fenêtre, carton et scotch |

Code couleur des effets (tout le film) : chaleur = rouge-orangé #ff5a2a avec ondulations ; froid = cyan #7fe0ff avec brume et flocons ; résultat / victoire = or #ffd23f ; échec = rouge ; argent = vert billets.

## Personnages
- **Lui** (anonyme) : costaud (`build: "stout"`), débardeur blanc taché de sueur, short orange, tongs puis pieds nus, cheveux bruns en épi, moustache. Toujours en sueur (gouttes qui perlent et tombent). Expressions : fier, béat, choqué, buté, dépité, triomphant.
- **Le chat** (témoin muet, hook seulement, et une réaction au plan 18) : chat roux, yeux qui s'écarquillent, « ! ».

## Plans (21), mots forts → effets
Chaque plan : action principale / jeu / mouvement secondaire, qui ne démarrent ni ne s'arrêtent ensemble.

| # | Début (mot) | Lieu | Images (3-4 par plan long) | Mots forts → effet (0-3 frames avant) | Caméra |
|---|---|---|---|---|---|
| 1 | f0 | KITCHEN jour | (a) gros plan 3/4 : il tire la porte du frigo, sûr de lui, sueur ; (b) large : petite cuisine écrasée de soleil, brume froide qui coule de la porte ; (c) le chat derrière le frigo, yeux qui sortent | HEATED w1 : la grille arrière s'embrase rouge + ondulation de chaleur + punch zoom + kick ; FRIDGE w8 : bouffée froide (flocons, brume) ; « ! » du chat vers f80-95 | chain : épaule → large (sur « kitchen » w4) → punch sur le chat (w8+20), toujours en poussée, orbit |
| 2 | w9 It's | KITCHEN jour | (a) fenêtre : soleil énorme, stores qui découpent des bandes, thermomètre extérieur ; (b) lui qui s'évente avec un journal, la plante fane ; (c) **gag littéral** : vue à travers la vitre du four, résistances rouges au premier plan, lui de l'autre côté = cuisiné | HOTTEST w11 : flare du soleil + thermomètre qui vire rouge ; OVEN w23 : les résistances s'allument (glow), teinte orange | rv fenêtre → lui, puis passe derrière la vitre du four sur « like an » |
| 3 | w24 So | dans le frigo | caméra entre les étagères (lait, œufs, pot de cornichons au premier plan) ; la porte s'arrache, son visage baigné de lumière froide ; il se plante bras écartés | YANKS w26 : porte qui s'ouvre vers nous, flash froid, buée qui jaillit ; « plants » w32 : pieds qui se plantent, poussière de givre | caméra intérieure, petite rotation, poussée |
| 4 | w39 Cold | KITCHEN jour | (a) ras du sol : brume froide qui roule sur ses orteils, orteils qui frétillent ; (b) visage béat, yeux fermés, cheveux soufflés ; (c) minuteur de cuisine tenu vers l'objectif « 10 » | toes w44 : brume + paillettes de givre ; ten w47 : minuteur à l'objectif ; GLORIOUS w48 : halo doré + étincelles ; WORKS w51 : teinte dorée verdict + étoile « ding » + pouce levé | chain sol → visage (rise) → minuteur |
| 5 | w52 But | KITCHEN jour | (a) horloge murale qui tourne en accéléré ; (b) thermomètre mural gros plan ; (c) son visage qui tombe | hour w54 : aiguilles qui filent ; UP w63 : mercure qui jaillit + éclat rouge + kick ; Not down w64-65 : visage qui chute, gouttes de sueur qui sautent | horloge → thermomètre (pan vertical sur UP) → lui |
| 6 | w66 Clearly | KITCHEN jour | lui en plan moyen, buté, lève UN doigt ; regard vers la porte du garage | one w67 : le doigt pop + petit éclat ; enough w71 : lumière sur la porte du garage | push rapide, orbit |
| 7 | w72 So | GARAGE | rais poussiéreux, il arrache la bâche (nuage de poussière), traîne le vieux frigo vert en reculant, crissement, étincelles au sol | drags w74 : bâche → nuage ; old w77 : le vieux frigo révélé (halo poussiéreux) | basse, le long du mouvement, suit le frigo |
| 8 | w82 and | KITCHEN jour | deux frigos côte à côte, il ouvre le second | TOO w85 : 2e bouffée froide plus grosse, ses cheveux soufflés | large oblique, push |
| 9 | w86 Then | KITCHEN jour | (a) les deux congélateurs du haut sautent ; (b) il grimpe dans le frigo, s'assoit ; (c) gros plan pied qui écrase le beurre | FREEZERS w88 : portes qui claquent ouvertes + glaçons qui volent + onde de givre ; climbs w91 : il se hisse ; BUTTER w96 : splat jaune + gouttes | chain : haut → plan moyen → pied |
| 10 | w97 The | KITCHEN nuit | cuisine bleu nuit, deux frigos ouverts qui rayonnent froid ; les grilles arrière rougeoient ; lui endormi dans le frigo ; la lune traverse la fenêtre en accéléré | motors w98 : vibrations, lignes de bourdonnement, grilles qui pulsent ; night w101 : la lune file | lente rotation autour des frigos, ondulations de chaleur |
| 11 | w102 By | KITCHEN aube | le soleil jaillit ; lui trempé ; le beurre a fondu en flaque autour de ses pieds | morning w103 : flare du lever ; MELTED w107 : le beurre s'effondre en flaque (irrégulière) + gouttes de sueur | rv de la fenêtre vers ses pieds |
| 12 | w108 How | KITCHEN jour | caméra qui tourne autour du frigo jusqu'à son dos : la grille brûlante ; il se penche sur le côté | cold w111 : petite buée bleue ; HOTTER w116 : la grille s'embrase + « ? » géant au-dessus de lui | orbit large derrière le frigo, warpU |
| 13 | w117 You | X-RAY | coupe bleue du frigo ; à l'intérieur, petites boules de chaleur rouges ; tampon « NO COLD MADE HERE » | cold w123 : tampon ; HEAT w126 : les boules rouges brillent et bougent | card, dérive latérale |
| 14 | w127 It | X-RAY | la pompe aspire les boules, elles filent dans le tuyau vers la grille arrière, la grille s'allume | grabs w128 ; box w133 ; coils w139 : lumière qui court le long du tuyau ; BACK w142 : grille éclatante | card + crayon/lumière qui suit le trajet |
| 15 | w143 With | X-RAY large | la coupe s'élargit à toute la cuisine : porte ouverte, les boules viennent de la cuisine, entrent, ressortent derrière, reviennent : grande flèche en boucle | open w146 : la porte s'ouvre dans le schéma ; kitchen w152 ; IN w158 : la boucle se ferme, flèche jaune qui pulse | card qui recule (zoom out) |
| 16 | w159 It's | SOL vue de dessus | balai qui pousse les miettes d'un côté de la cuisine à l'autre ; les miettes roulent et restent | crumbs w162 : miettes qui partent en cascade ; OTHER w171 : elles s'arrêtent contre l'autre mur, petite poussière | plongée, la caméra suit le balai |
| 17 | w172 And | PRISE / derrière le frigo | (a) compresseur qui tremble ; (b) prise : étincelle, lumière qui court dans le câble ; (c) compteur électrique dont le disque s'emballe | compressor w174 : tremblement ; nonstop w176 : lignes de vibration ; ELECTRICITY w180 : étincelle + éclair le long du câble ; extra heat w184-185 : nouvelles boules rouges qui sortent | chain câble → compteur |
| 18 | w186 His | KITCHEN jour | large : les deux frigos virent au rouge comme des radiateurs, ondulations ; billets qui s'envolent de son portefeuille vers les frigos ; le chat sur le frigo se tasse | two w187 : les 2 frigos s'allument l'un après l'autre ; expensive w191 : billets en cascade ; HEATERS w192 : teinte verdict rouge + punch zoom sur son visage dépité | rv large → visage |
| 19 | w193 So | KITCHEN jour | il arrache la prise du frigo de secours (étincelle, la lumière s'éteint) ; il pousse le premier frigo dos vers la fenêtre, effort, sueur | unplugs w195 : étincelle + lumière qui meurt ; shoves w199 : poussée, crissement ; WINDOW w206 : le dos du frigo traverse la fenêtre, kick, morceaux de plante | basse, le long de la poussée |
| 20 | w207 He | KITCHEN → EXTÉRIEUR | (a) mains qui collent le scotch et le carton (pop pop) ; (b) dehors : la chaleur sort en ondulations rouges par la grille ; (c) dedans : air bleu frais qui l'enveloppe, soulagé | seals w208 : scotch qui claque ; OUTSIDE w215 : flèche de chaleur qui traverse la fenêtre + teinte verte (réussite) | chain mains → raccord par la fenêtre vers l'extérieur |
| 21 | w216 Congratulations | EXTÉRIEUR | (a) lui à la fenêtre, fier, confettis ; (b) recul : la façade, le frigo qui dépasse de la fenêtre, carton scotché, de travers ; à côté la maison voisine avec une vraie clim propre | Congratulations w216 : confettis + teinte dorée ; reinvented w219 : ampoule « ding » ; air conditioner w221-222 ; ugliest w224 : grand recul, le frigo laid entier, petit « boing » du carton | rv plan moyen → grand large, puis poussée lente jusqu'à la fin |

## Raccords
- 1 → 2 : fondu 8 frames, caméras en mouvement. 2 → 3 : coupe sèche sur YANKS (choc). 7 (garage) → 8 : raccord sur le vieux frigo qui traverse. 9 → 10 : fondu lent vers la nuit. 10 → 11 : fondu nuit → aube. 12 → 13 : raccord grille réelle → grille du schéma. 15 → 16 : fondu. 19 → 20 : raccord sur la fenêtre. 20 → 21 : coupe sur « Congratulations ».

## Ordre de fabrication
1. Copier `fram_fx` → `fridge`, composition `FridgeShort`, `words.ts` depuis la voix.
2. **Plan 1 d'abord (le hook)** : cuisine jour, frigo héros en vrai 3D (porte qui pivote, étagères, lumière intérieure, grille arrière émissive), lui, le chat, brume, chaleur. Rendre 0-90 et le montrer à Gavri.
3. Les autres plans de la cuisine, puis garage, nuit/aube, X-ray, extérieur.
4. Animatic complet avec la voix → check_film + alive → Codex.
