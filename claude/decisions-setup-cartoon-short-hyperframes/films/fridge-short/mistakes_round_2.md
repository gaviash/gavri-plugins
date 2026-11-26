# Defects, round 2 — He Heated His Kitchen With an Open Fridge

Fichier revu : `~/remotion-shorts/out/fridge/anim3_voice.mp4`. Empreinte **SHA-256 `1a72dca06427f170f536eccb4a2df08611d16653ddf0fbbb4d8b27ac62c13357`**, calculée directement sur le MP4.

**Progrès nets, mais image encore non verrouillable.** Sur les 32 points du round 1 : **15 corrigés, 11 partiellement corrigés, 6 non corrigés**, dont **5 choix explicitement acceptés** et exclus des demandes de correction (#1, #2, #4, #11, #29). Il reste **12 points actifs du round 1**, plus **une régression de cadrage confirmée (#33)**. Les 13 lignes actives ci-dessous comprennent **4 HIGH et 9 MEDIUM**.

Aucun code, fichier de voix, script de production ou fichier vidéo modifié ; aucun rendu Remotion lancé. Écritures limitées à `review_v3/` et au présent rapport. Les correctifs proposés ne sont ni appliqués ni rendus.

Gravité : **HIGH** = bug visuel manifeste ou action décisive perdue ; **MEDIUM** = contact, explication ou gag insuffisamment lisible ; **LOW** = finition. Les numéros 1–32 gardent leur sens du round 1 ; les nouveaux défauts commencent à 33.

## Preuves et méthode

Lecture du skill demandé `~/.claude/skills/cartoon-3d-short/SKILL.md`, puis de DENSITY, notamment **Review / Action / Effects and explanations**, et de STAGING, notamment **Comedy and acting / Contacts**. Lecture de `mistakes_round_1.md` et de l'index de mots. Les constats reposent sur les images extraites d'anim3 ; les portions utiles de `story.ts`, `cast.ts`, `toon.ts`, `world.ts`, `fridgefx.ts` et `kitchen.ts` ont ensuite servi à localiser les plus petits correctifs.

- Source : **540×960, 30 i/s, 1 952 images, 65,0667 s de vidéo** ; voix AAC mono 48 kHz, durée audio 65,09 s. Frames **f0 à f1951**, temps = frame / 30. La numérotation des **22 plans narratifs** est celle du round 1 ; le titre « Plans (21) » du PLAN ne reflète pas sa division finale.
- Extraction native complète dans [review_v3/frames30](review_v3/frames30/). Elle couvre donc aussi tous les moments corrigés, les mots forts, leurs anticipations, contacts et récupérations, sans sélectionner seulement leurs meilleures images.
- **326 images à 5 i/s**, f0, f6…f1950, dans [frames5](review_v3/frames5/), examinées sur les **22 planches** [sheets5](review_v3/sheets5/), à **270×480 par vignette**. Ce sont des liens physiques vers les images natives correspondantes : aucun rééchantillonnage temporel ambigu.
- **49 planches consécutives à 30 i/s** dans [sheets30](review_v3/sheets30/), toutes ouvertes. Leur union couvre **les 1 952 frames, sans trou**. Les vignettes de 135×240 servent à suivre l'ordre du mouvement, pas à valider seules un contact.
- Ouvertures individuelles en **540×960**, notamment f156, f178, f180, f183, f360, f390, f655, f658, f662, f726, f727, f737, f752, f756, f757, f760, f762, f764, f800, f858, f1326, f1360, f1442, f1554, f1616, f1630, f1646, f1653, f1661, f1876, f1904. **12 séquences de preuve** supplémentaires à 270×480 dans [defects](review_v3/defects/).
- Pour chaque point du round 1, une frame courante `defects/NN_anim3.jpg` ; pour #33, une [comparaison anim2/anim3 à f1876](review_v3/defects/33_comparaison.jpg). Ces images montrent les versions effectivement livrées. Aucun « après correctif proposé » n'est fabriqué.
- Synchronisation évaluée contre **words_index.txt**, sans écoute indépendante de l'attaque acoustique. Examen visuel séquentiel ; **pas de lecture audiovisuelle temps réel revendiquée**.
- Index : [sheet_index.json](review_v3/sheet_index.json), [evidence_index.json](review_v3/evidence_index.json), [empreinte source](review_v3/source.sha256).

**Mesures recalculées sur anim3 :** [alive](review_v3/alive.txt) **PASS** : mort **0,5 %**, quasi immobile **1,0 %**, plus longue immobilité **0,27 s**, aucune séquence quasi immobile ≥0,5 s. [Density](review_v3/density.txt) : fixe **0,5 % PASS**, mouvement faible **0,6 % PASS**, **26 looks PASS**, look dominant **16,9 % PASS** ; intervalle moyen entre changements détectés **2,5 s FAIL**, changement médian **25,8/1000 FAIL**. Le détecteur trouve 26 segments, pas les 22 plans narratifs. Les coupes internes, flashes et fondus influencent ce compte : **ne pas fusionner des plans ni ajouter une dérive pour satisfaire ces deux seuils**. Aucun contact n'est validé par un PASS métrique.

## 1. Verdict technique — amélioré, non validé

Le décodage atteint f1951. Les deux traversées caméra les plus gênantes sont supprimées : **coupe à f229 au plan 3**, puis **coupe à f928 au plan 12**. L'étoile se résorbe avant f951 ; le tampon s'efface avant HEAT ; les points des schémas suivent désormais des parcours continus. Le balai ne disparaît plus et le portefeuille a une tenue puis une chute identifiables.

Il reste des ruptures physiques visibles : **le minuteur ne revient pas avec sa main**, le passage assis conserve **un saut de tête et de silhouette entre f726 et f727**, des portes/étagères masquent encore le personnage assis, la fiche est réduite à un objet presque sans câble, et le début de la bascule cache encore les appuis des mains. La course du plan 19 garde le héros au bord droit, parfois largement coupé, au lieu de le suivre entièrement.

Les pas des plans 7 et 16 existent, et la poussée du plan 19 a bien des jambes actives. Cela corrige l'immobilité des pieds ; **cela ne supprime pas encore le glissement latéral des plans 7/16**. Leur dessin frontal lève les pieds sans compenser leur translation au sol.

**Acquis à conserver :** froid sur les pieds ; hausse du thermomètre dégagée ; insert moteur ; contact main–balai pendant le déplacement ; dépôt du balai visible ; gros plan beurre–semelle ; trajectoires des schémas ; tenue/chute du portefeuille ; main–fiche au débranchement ; poussée couchée vers f1661–1682 ; dernière bande pressée vers f1720–1721. Ne pas refaire ces gestes entiers pour corriger leur début ou leur fin.

## 2. Verdict lisibilité — fil global clair, plusieurs gestes encore incomplets au téléphone

L'histoire se suit : chaleur, faux soulagement, échec, deux appareils, beurre, explication, consommation et rejet dehors. La fonte est beaucoup plus facile à nommer grâce au rapproché. L'insert moteur donne enfin une cause visible à « motors ». L'entrée des points dans la machine puis leur passage par la pompe sont observables.

Les faiblesses se concentrent sur **l'entrée dans le frigo**, **le pied qui écrase le beurre**, **le circuit électrique**, **la course et l'appui initial de la poussée**, puis **le gag UGLIEST**. Dans ces passages, la voix ou la connaissance de l'intention complète encore ce que le spectateur voit. La fin montre la clim voisine entière, mais rogne maintenant l'autre terme de la comparaison.

| Plan / temps source | Lecture muette à 270×480 |
|---|---|
| 1 · 0,00–2,97 | Hook validé par Gavri : conservé. #1 et #2 ne sont pas des demandes actives. |
| 2 · 2,97–6,53 | Soleil → chaleur → éventail → gag du four : clair. Journal tenu jusqu'à f179, puis main libérée alors que le papier continue, #3. |
| 3 · 6,53–9,67 | Ouverture puis corps entier et petit saut : clair, traversée supprimée. Prise initiale secondaire laissée telle quelle par choix. |
| 4 · 9,67–13,97 | Nappe froide locale visible sur POURS. Le « 10 » se lit très bien ; sa fin reste un retrait de la main sans retrait du minuteur, #7. |
| 5 · 13,97–17,80 | Heure qui passe, colonne haute, dépit : clair. Le sommet rouge n'est plus sous le centre blanc du burst. |
| 6 · 17,80–19,70 | Un appareil ne suffit pas → idée d'en prendre deux : clair. |
| 7 · 19,70–21,40 | Traction et effort reconnaissables, jambes animées. Appuis encore glissés, #9. |
| 8 · 21,40–22,57 | Le deuxième frigo s'ouvre. La porte cache la prise effective, malgré la cible de main ajoutée, #10. |
| 9 · 22,57–25,93 | Deux freezers puis héros assis : résultat clair. Son changement de corps saute, le pied reste petit et son mouvement propre peu distinct, #12–14. |
| 10 · 25,93–27,47 | Dôme et arcs sur MOTORS, puis dormeur et z : lecture acquise. La porte principale ne coupe plus sa joue comme auparavant. |
| 11 · 27,47–29,77 | Réveil → rapprochement sur beurre/semelle → motte aplatie, gouttes et flaque → dégoût : acquis. |
| 12 · 29,77–32,23 | Face → grille chaude → réaction : clair, sans traversée. L'étoile finit dans le bon cadrage. |
| 13 · 32,23–35,67 | Tampon lisible, puis effacement et départ visible des points : acquis. |
| 14 · 35,67–38,97 | Intérieur → plaque → descente → pompe → grille : trajet continu, acquis. |
| 15 · 38,97–42,73 | Points provenant de la pièce, entrée à gauche, passage machine et retour dans la même pièce : acquis. Plusieurs points bougent à la fois ; la grande flèche est une synthèse, pas la preuve unique. |
| 16 · 42,73–45,80 | Balai tenu, miettes transportées, balai posé et conservé : acquis. Héros dégagé du frigo ; appuis latéraux à finir, #9. |
| 17 · 45,80–50,03 | Prise maintenant reconnaissable et secousse sur NONSTOP. La connexion prise→cordon→moteur reste absente de la lecture, #25. |
| 18 · 50,03–53,33 | Billets issus du portefeuille, chute vide, appareils rouges et dépit : acquis. |
| 19 · 53,33–56,67 | Débranchement identifiable ; le cordon manque. Course coupée à droite, prise de poussée cachée, puis poussée couchée lisible, #27–30. |
| 20 · 56,67–57,83 | Dernière bande pressée : acquis. Les bandes antérieures sont une ellipse acceptable ; aucune nouvelle série de poses à ajouter. |
| 21 · 57,83–59,80 | Chaleur physique dehors, puis flèche de sortie : clair. |
| 22 · 59,80–65,07 | Fierté et clim voisine claire. Comparatif rogné à droite (#33), mouvement du scotch invisible depuis dehors (#32). |

### Tenues de plus de 0,5 s : ce que le spectateur regarde

Aucune immobilité de pixels ≥0,5 s selon alive. Les tenues ci-dessous concernent le jeu et la composition, pas des freezes. Les causes et résultats doivent rester lisibles sans exiger une nouvelle action à chaque demi-seconde.

| Temps / frames approximatives | Plans | Objet du regard et décision |
|---|---:|---|
| 1,13–2,87 / f34–86 | 1 | Dépit puis réaction du chat dans le large accepté. Conserver le choix de Gavri. |
| 3,47–4,60 / f104–138 | 2 | Soleil satisfait et canicule : gag de préparation au four. Même composition assez longtemps, mais information identifiable ; pas de nouveau défaut bloquant ni de zoom supplémentaire demandé. |
| 7,83–9,53 / f235–286 | 3 | Préparation du petit saut, planté puis plaisir. Le saut donne maintenant une ponctuation lisible. |
| 10,27–11,27 / f308–338 | 4 | La nappe traverse les pieds, puis se dissipe. Ce n'est plus l'attente vide du round 1. |
| 12,17–13,10 / f365–393 | 4 | Lecture de « 10 », plaisir, retrait : tenue utile ; seul le retrait incohérent est à corriger. |
| 14,10–14,90 / f423–447 ; 15,60–16,20 / f468–486 | 5 | Horloge active puis attente du verdict : préparation utile. |
| 23,30–23,83 / f699–715 | 9 | Résultat des deux ouvertures, flocons et satisfaction avant l'entrée. Acceptable, sans rouvrir #11. |
| 24,43–25,03 / f733–751 | 9 | Installation assise avant le pied. Utile si le saut et le masque sont réparés. |
| 26,67–27,30 / f800–819 | 10 | Dormeur, z et chaleur persistante : conséquence nocturne justifiée. |
| 27,80–28,27 / f834–848 | 11 | Réveil et regard avant le rapproché : anticipation utile. |
| 32,43–33,70 / f973–1011 | 13 | Chaleur déjà présente dans la boîte avant le tampon. Prépare « ne fabrique pas de froid » ; les oscillations seules ne démontrent pas encore le transfert, qui suit ensuite. |
| 45,93–47,80 / f1378–1434 | 17 | Compresseur en fonctionnement continu, secousse ponctuelle et arcs. Tenue motivée ; il manque la liaison électrique qui donne son sens au cadrage suivant. |
| 52,80–53,20 / f1584–1596 | 18 | Portefeuille tombé hors champ, mains vides et mine défaite : après-coup comique réussi. |
| 57,97–59,73 / f1739–1792 | 21 | Chaleur sortante puis direction de sortie : lecture utile, sans action additionnelle. |
| 60,00–61,23 / f1800–1837 | 22 | Fierté et confettis : célébration motivée. |
| 62,40–63,27 / f1872–1898 | 22 | Comparaison utile, mais son objet de droite est coupé, #33. |
| 64,40–65,03 / f1932–1951 | 22 | Salut final et rejet de chaleur : après-coup légitime. Le détail de bricolage doit avoir été vu avant, #32. |

## 3. Verdict proximité avec le style — look proche, dynamisme présent, jeu physique encore inégal

**Look et variété : convaincants à ce stade.** Traits noirs, personnages plats dans le décor 3D, palette jaune/menthe, profondeur et changements de lumière restent cohérents. Garage, nuit, matin, coupe bleue et extérieur renouvellent le film. La nouvelle vue du moteur et le rapproché du beurre apportent une vraie information, au lieu d'un simple agrandissement du visage.

**Dynamisme : présent, sans besoin de particules globales supplémentaires.** Les coupes ont supprimé des traversées et les pas ont remplacé plusieurs translations figées. L'image reste active. La faiblesse vient surtout de la coordination : une main et son objet n'utilisent pas toujours la même fin de trajectoire, le nuage ne cache pas le changement de corps, et la caméra précède le coureur. Davantage de vitesse ou de flashes amplifierait ces défauts.

**Jeu comique : mieux matérialisé, encore incomplet.** La chute du portefeuille et la lecture du beurre fonctionnent mieux. L'entrée assise et l'écrasement doivent encore montrer une préparation, un contact et une conséquence distincts. UGLIEST garde un signe graphique sans transformation matérielle visible. Le hook accepté ne fait l'objet d'aucune nouvelle prescription, en particulier aucun zoom sur le chat.

Proximité jugée selon le skill et ses références écrites, **sans nouvelle comparaison directe aux vidéos privées** et sans score numérique prétendument mesuré.

### Synchronisation observée des mots forts

Repères de `words_index.txt`. La présence d'un effet n'implique pas la réussite du geste ; une anticipation peut précéder le mot. Les départs indiqués sont visuels, sans validation acoustique indépendante.

| Mot / frame | Ce que montre anim3 | Verdict |
|---|---|---|
| HEATED f7 ; FRIDGE f55 | Accent chaud vers f4–7, froid vers f53, témoin ensuite. | Hook accepté, conservé. |
| HOTTEST f100 ; OVEN f183 | Flare dès f97, cadre du four dès f180. | Accents présents ; rupture de prise du journal à f180, #3. |
| YANKS f205 ; PLANTS f249 | Ouverture et froid dès f203 ; coupe f229 puis petit saut/planté autour de f249. | Traversée corrigée ; prise secondaire acceptée telle quelle. |
| POURS f308 | Nappe locale à partir de f305, progression visible sur f312–330. | Corrigé. |
| TEN f355 ; GLORIOUS f364 ; WORKS f398 | « 10 » présenté, halo et expression vers f361–362, victoire dès f395. | Accents présents ; fin du minuteur incohérente f385–394, #7. |
| HOUR f428 ; UP f491 ; NOT DOWN f509–516 | Aiguilles, hausse, éclat décalé à droite, retour au dépit. | Sommet rouge lisible, #8 corrigé. |
| ONE f545 ; ENOUGH f570 | 1→2, idée et retournement. | Lisible. |
| DRAGS f600 ; OLD f614 | Effort, pas alternés, poussière et glint. | Action présente ; glissement des appuis, #9. |
| TOO f660 ; FREEZERS f690 | Ouvertures et bursts décalés. | TOO : prise masquée, #10. FREEZERS : choix accepté, #11 exclu. |
| CLIMBS f723 | Ascension puis changement assis à f727. | Mouvement commencé sur le bon mot, raccord de corps défaillant, #12. |
| BUTTER f762 | Début de splat f760, réaction f761, écrasement/gouttes ensuite. | Accent présent ; pied petit et descente surtout portée par le corps/cadrage, #13. |
| MOTORS f782 | Arrière du frigo et dôme visibles avant la coupe au dormeur f794. | Corrigé, sans nouvel insert nécessaire. |
| MORNING f831 ; MELTED f861 | Réveil, rapproché atteint vers f854–855, matière jaune, gouttes et effet dès f859. | Fonte maintenant lisible, #15 corrigé. |
| HOTTER f944 | Grille révélée à f928, étoile dès f941, rétrécissement f947–950, retour visage f951. | #17–18 corrigés. |
| COLD f1013 ; HEAT f1050 | Tampon, effacement f1039–1046, burst sur la zone intérieure dès f1047 et départ des points. | #19 corrigé. |
| GRABS f1074 ; BOX f1102 ; COILS f1137 ; BACK f1150 | Points continus vers plaque, pompe et arrière ; accent BACK dès f1147. | #20 corrigé ; ne pas remettre les anciennes branches à sauts. |
| KITCHEN f1220 ; IN f1263 | Entrée des points dans le caisson, passage par la pompe et retour ; flèche puis accent dès f1260. | #21 corrigé. |
| CRUMBS f1305 ; OTHER f1354 | Balayage commencé avant CRUMBS, arrêt/dépôt autour de f1352–1360. | Objet réellement manipulé ; aucune obligation d'ajouter un burst sur chaque miette. |
| NONSTOP f1399 ; ELECTRICITY f1442 | Secousse autour de NONSTOP ; glint f1438, impulsions ensuite. | Prise identifiable ; trajet du câble toujours illisible, #25. |
| EXPENSIVE f1556 ; HEATERS f1570 | Billets depuis portefeuille tenu ; teinte rouge dès f1568, chute vide à partir de f1570. | #26 corrigé. |
| UNPLUGS f1609 ; SHOVES f1644 ; WINDOW f1685 | Fiche monte avec la main ; appui puis bascule et arrivée avant WINDOW. | Bon repérage global ; cordon, suivi et contact initial à finir, #27–30. |
| SEALS f1707 ; GAP f1721 | Main remonte vers dernière bande, contact f1720–1721. | Acquis ; garder l'ellipse des bandes déjà posées. |
| OUTSIDE f1765 | Chaleur visible avant flèche dès f1756, éclat vers f1763. | Clair et causal. |
| CONGRATULATIONS f1796 ; REINVENTED f1842 | Confettis et fierté, puis ampoule vers f1838–1842. | Accents lisibles. |
| AIR CONDITIONER f1865–1868 ; UGLIEST f1902 | Recul comparatif ; signe « ! » et retour plus près. | Clim voisine entière, mais frigo de droite rogné (#33) ; scotch non visible (#32). |

## Suivi des 32 défauts du round 1

**« Non corrigé — accepté » n'est pas une demande de travail.** Cela conserve la vérité visuelle et l'arbitrage de Gavri. Les frames sont celles d'anim3, y compris lorsqu'un défaut a changé de moment.

| # | Time (s) / frame | Shot | Statut | Preuve et constat actuel |
|---:|---|---:|---|---|
| [1](review_v3/defects/01_anim3.jpg) | 0,50 / f15 | 1 | **Non corrigé — accepté** | Le visage est encore coupé à droite dans le punch. Hook validé : aucune modification demandée. |
| [2](review_v3/defects/02_anim3.jpg) | 2,40 / f72 | 1 | **Non corrigé — accepté** | Le chat réagit dans le large, sans plan rapproché dédié. Refus explicite d'un zoom : ne pas le proposer. |
| [3](review_v3/defects/03_anim3.jpg) | 5,20 puis 6,00–6,50 / f156 puis f180–195 | 2 | **Partiellement corrigé** | Prise acquise pendant l'éventail ; passage à la pose du four à f180 libère la main et laisse le papier en l'air. [Séquence](review_v3/defects/03_sequence.jpg). |
| [4](review_v3/defects/04_anim3.jpg) | 6,73 / f202 | 3 | **Non corrigé — accepté** | Contact initial secondaire toujours caché par porte/bac. Choix de laisser cette prise. |
| [5](review_v3/defects/05_anim3.jpg) | 7,60–8,17 / f228–245 | 3 | **Corrigé** | Coupe à f229 vers un vrai corps entier ; aucune frame intermédiaire dans le visage. |
| [6](review_v3/defects/06_anim3.jpg) | 10,17–11,27 / f305–338 | 4 | **Corrigé** | Nappe basse qui progresse sur les pieds et les traverse ; POURS produit un changement local visible. |
| [7](review_v3/defects/07_anim3.jpg) | 12,83–13,17 / f385–395 | 4 | **Partiellement corrigé** | Main accompagne l'approche/tenue, mais revient seule ; minuteur encore face caméra à f390–393, disparu à f395. [Séquence](review_v3/defects/07_sequence.jpg). |
| [8](review_v3/defects/08_anim3.jpg) | 16,37–16,70 / f491–501 | 5 | **Corrigé** | Centre blanc déporté à droite ; sommet de la colonne rouge visible pendant le verdict. |
| [9](review_v3/defects/09_anim3.jpg) | 20,00–21,30 ; 43,80–44,20 ; 55,10–56,07 / f600–639 ; f1314–1326 ; f1653–1682 | 7,16,19 | **Partiellement corrigé** | Pas présents dans les trois actions. Aux plans 7/16, pieds qui montent mais restent latéralement solidaires du corps pendant que le sol défile. Poussée couchée nettement améliorée. [Échantillons](review_v3/defects/09_sequence.jpg). |
| [10](review_v3/defects/10_anim3.jpg) | 21,77–22,07 / f653–662 | 8 | **Partiellement corrigé** | Cible mobile ajoutée, mais main derrière le panneau durant l'ouverture ; elle ne devient visible qu'après la prise utile. [Séquence](review_v3/defects/10_sequence.jpg). |
| [11](review_v3/defects/11_anim3.jpg) | 23,00 / f690 | 9 | **Non corrigé — accepté** | Ouvertures secondaires sans prises lisibles, volontairement conservées. |
| [12](review_v3/defects/12_anim3.jpg) | 24,20–24,27 / f726–728 | 9 | **Partiellement corrigé** | Ascension ajoutée et bascule avancée. Tête et buste descendent brutalement à f727 ; petit nuage sur le ventre, visage non masqué. L'ancien saut f736→737 est déplacé, pas éliminé. [Séquence](review_v3/defects/12_sequence.jpg). |
| [13](review_v3/defects/13_anim3.jpg) | 25,07–25,53 / f752–766 | 9 | **Partiellement corrigé** | Semelle rejoint mieux la motte, avec résultat jaune. Mais c'est surtout le personnage entier qui monte/descend ; pas de levée distincte du pied et contact petit, couvert de froid au moment du splat. [Séquence](review_v3/defects/13_sequence.jpg). |
| [14](review_v3/defects/14_anim3.jpg) | 24,57–25,27 / f737–758 ; contrôle f800 | 9–11 | **Partiellement corrigé** | Porte principale plus dégagée la nuit. Au plan 9, la porte du freezer coupe encore le bord gauche du front et un bac masque le bras/flanc. [Séquence](review_v3/defects/14_sequence.jpg). |
| [15](review_v3/defects/15_anim3.jpg) | 28,47–29,17 / f854–875 | 11 | **Corrigé** | Rapproché beurre–semelle assez grand pour lire le jaune, son aplatissement et les gouttes vers la flaque ; retour à la réaction. |
| [16](review_v3/defects/16_anim3.jpg) | 25,93–26,47 / f778–794 | 10 | **Corrigé** | Vue arrière sur dôme vibrant avant retour dormeur ; cause du bruit désormais visible. |
| [17](review_v3/defects/17_anim3.jpg) | 30,90–31,00 / f927–930 | 12 | **Corrigé** | Coupe à f928, aucune traversée beige plein écran. |
| [18](review_v3/defects/18_anim3.jpg) | 31,57–31,70 / f947–951 | 12 | **Corrigé** | Étoile réduite à une faible trace à f950, puis coupe à f951. Plus de grand effet abandonné en cours. |
| [19](review_v3/defects/19_anim3.jpg) | 34,63–35,00 / f1039–1050 | 13 | **Corrigé** | Tampon effacé avant f1047 ; effet et points visibles sur HEAT. |
| [20](review_v3/defects/20_anim3.jpg) | 36,00–38,97 / f1080–1169 | 14 | **Corrigé** | Les étapes intérieures, pompe et sortie se raccordent sans les sauts du round 1. |
| [21](review_v3/defects/21_anim3.jpg) | 39,20–42,53 / f1176–1276 | 15 | **Corrigé** | Points franchissant le côté avant gauche, rejoignant plaque, pompe, grille puis pièce ; ce n'est plus l'ellipse extérieure seule. |
| [22](review_v3/defects/22_anim3.jpg) | 42,87–45,03 / f1286–1351 | 16 | **Corrigé** | Bras conduit au manche pendant la translation ; contact visuellement conservé, notamment f1326. |
| [23](review_v3/defects/23_anim3.jpg) | 45,07–45,73 / f1352–1372 | 16 | **Corrigé** | Balai bascule vers le sol, y reste jusqu'au fondu. La disparition de f1358 n'existe plus. |
| [24](review_v3/defects/24_anim3.jpg) | 43,13–43,83 / f1294–1315 | 16 | **Corrigé** | Visage et torse passent devant le frigo ; poignées ne les découpent plus. Table évitée. |
| [25](review_v3/defects/25_anim3.jpg) | 46,63–48,80 / f1399–1464 | 17 | **Partiellement corrigé** | Prise identifiable et accent NONSTOP. Toujours pas de cordon lisible reliant cette prise au dôme ; impulsion surtout sur la prise/compresseur superposés. [Séquence](review_v3/defects/25_sequence.jpg). |
| [26](review_v3/defects/26_anim3.jpg) | 51,60–52,80 / f1548–1584 | 18 | **Corrigé** | Portefeuille au bout du bras pendant les billets, relâché sur HEATERS, chute et mains vides. |
| [27](review_v3/defects/27_anim3.jpg) | 53,60–54,13 / f1608–1624 | 19 | **Partiellement corrigé** | Double fiche supprimée, main–fiche conservée. Mais le cordon du frigo est aussi masqué : ne reste qu'un petit moignon noir au bas de la fiche tenue. [Séquence](review_v3/defects/27_sequence.jpg). |
| [28](review_v3/defects/28_anim3.jpg) | 54,27–54,57 / f1628–1637 | 19 | **Partiellement corrigé** | Panoramique plus précoce et destination retrouvée ; héros encore coupé à droite, presque absent vers f1631, puis passant derrière le frigo. [Séquence](review_v3/defects/28_sequence.jpg). |
| [29](review_v3/defects/29_anim3.jpg) | 54,43–54,57 / f1633–1637 | 19 | **Non corrigé — accepté** | Claquement déplacé pendant le passage ; prise secondaire de fermeture non montrée. Aucun nouveau geste de poignée demandé. |
| [30](review_v3/defects/30_anim3.jpg) | 54,60–55,13 / f1638–1654 | 19 | **Partiellement corrigé** | Temps d'appui ajouté et effort du corps lisible. Main(s) et moitié droite du visage encore derrière le caisson avant la bascule ; point noir isolé au bord haut vers f1653. [Séquence](review_v3/defects/30_sequence.jpg). |
| [31](review_v3/defects/31_anim3.jpg) | 62,23–63,20 / f1867–1896 | 22 | **Corrigé** | Boîte de clim voisine entière avec marge à gauche. Le déplacement crée toutefois #33 à droite ; ne pas considérer le comparatif entier comme validé. |
| [32](review_v3/defects/32_anim3.jpg) | 63,30–63,60 / f1899–1908 | 22 | **Non corrigé** | Le scotch animé n'est pas visible depuis ce côté du carton ; à l'écran, seulement « ! » et rapprochement. [Séquence](review_v3/defects/32_sequence.jpg). |

## Régressions et défauts déplacés par les changements

- **#33, nouveau et confirmé par comparaison :** le recadrage de #31 récupère la clim voisine à gauche mais coupe le frigo bricolé à droite. À f1876, anim2 montrait son bord droit et le volet ; anim3 les rejette hors champ. Le héros est aussi un peu plus petit. Ce n'est pas une demande d'élargir encore le plan.
- **#7, nouvelle rupture de fin de geste dans un défaut ancien :** la trajectoire de main a un retour que le dessin du minuteur n'utilise pas. Le début s'améliore, la fin reste désolidarisée. Garder un seul numéro et un seul correctif.
- **#12, défaut déplacé :** le saut de pose passe de f736→737 à f726→727. Le nuage ajouté masque le ventre, pas la descente instantanée de la tête. Ce n'est pas une transition devenue continue.
- **#27, effet secondaire de la suppression du doublon :** cacher fiche et cordon fixes enlève le mauvais doublon, mais enlève aussi la liaison avec l'appareil. Un trait très court sous la fiche ne la remplace pas.
- **#14, masque résiduel distinct :** ouvrir davantage la grande porte améliore la nuit ; cela ne dégage pas la porte supérieure du front pendant l'installation. Corriger le masque effectivement vu, pas rouvrir uniformément toutes les portes.

Les doubles silhouettes des fondus de changement de lieu ne sont pas comptées comme nouveaux sauts. Les raccourcis narratifs acceptés (#4/#11/#29) ne sont pas recyclés sous de nouveaux numéros. Pas d'autre nouvelle traversée plein cadre repérée dans la passe exhaustive ; les régressions locales ci-dessus restent les priorités.

## Relevé des défauts restants — une ligne par défaut actif

Fichiers sous `~/remotion-shorts/src/videos/fridge/`. **Correctifs locaux proposés, non exécutés.** Les critères écran ci-dessous devront être vérifiés dans le prochain animatic ; ce ne sont pas des coordonnées rendues ou garanties. Pour les points clos et les choix acceptés, aucun travail demandé.

| # | Time (s) / frame | Shot | Problem (what the viewer sees) | Severity | Fix (smallest specific change) | Status |
|---:|---|---:|---|---|---|---|
| [3](review_v3/defects/03_sequence.jpg) | 6,00–6,50 / f180–195 | 2 | La main quitte le journal sur OVEN ; papier qui continue de s'éventer seul. | MEDIUM | `cast.ts` case2 : conserver pose compatible `offer`, `handAt` et `tilt:0` pendant le gag du four, jusqu'à la coupe f196. Garder visage étourdi, teinte, tête penchée et cadre du four. Pas de nouveau dépôt : simplement prolonger la prise déjà réussie f156–179. | open |
| [7](review_v3/defects/07_sequence.jpg) | 12,83–13,17 / f385–395 | 4 | Main retirée, minuteur encore face caméra, puis suppression. | MEDIUM | `cast.ts` case4 : dessiner le minuteur avec **le même `TP` et le même `tk`** que sa main, y compris le retour f385–390, et une même borne de visibilité. Supprimer le second calcul `tp/k` qui ne comporte que l'aller. Garder taille/lecture du « 10 » pendant la tenue ; ne libérer la main qu'après le retrait commun. | open |
| [9](review_v3/defects/09_sequence.jpg) | 20,00–21,30 ; 42,93–45,03 / f600–639 ; f1288–1351 | 7,16 | Le pied posé accompagne encore la translation latérale ; il monte/descend mais ne s'ancre pas au sol. | MEDIUM | `toon.ts` jambes de marche frontales utilisées par cases7/16 : reprendre le calcul appui/reprise déjà présent dans `bodySide`, avec déplacement projeté sur l'axe de marche ; conserver bras, visage et cible main–balai. La phase distance seule ne suffit pas si l'abscisse de cheville reste fixe dans la carte. Contrôle : pied d'appui sur le même point du carrelage/sol pendant son appui. Garder les pas de poussée du plan19. | open |
| [10](review_v3/defects/10_sequence.jpg) | 21,77–22,07 / f653–662 | 8 | La cible existe mais le panneau masque la main pendant la prise ; la porte paraît encore partir seule. | MEDIUM | `story.ts` CAMS[8] : déplacer légèrement l'axe du côté de la poignée pour exposer **la cible actuelle**, sans changer son animation ni son timing. Si nécessaire, ajuster seulement le décalage du héros dans case8 avec le même `hp8` utilisé par `onCard`. Critère : poignée et extrémité de main visibles ensemble sur plusieurs frames entre f653 et f661. Aucun autre geste de poignée à ajouter. | open |
| [12](review_v3/defects/12_sequence.jpg) | 24,20–24,43 / f726–733 | 9 | La tête descend brutalement au changement debout→assis ; nuage trop bas pour masquer le saut. | HIGH | `cast.ts` case9 : conserver la position écran de la tête au basculement f727 en compensant l'ancrage vertical de la carte assise, puis résorber cette compensation pendant la descente sur environ 6–8 f. Garder saut et petit nuage. Si le raccord des jambes reste visible, interpoler leurs points localement ; **ne pas grossir un nuage pour cacher toute l'action**. Comparer d'abord f726/f727 à caméra inchangée. | open |
| [13](review_v3/defects/13_sequence.jpg) | 25,07–25,57 / f752–767 | 9 | Levée propre du pied peu lisible, petit contact couvert par le froid et changement de cadrage ; on lit mieux la surprise que le geste. | HIGH | Case9 / dessin `sit` : faire lever puis descendre **la seule cheville concernée**, avec la motte réelle comme cible, au lieu de porter surtout tout le corps par `lift9`. `CAMS[9]` : amener son dernier regard sur semelle+motte avant la descente et le tenir jusqu'au résultat ; réutiliser l'échelle acquise au plan11. Réduire seulement la brume au contact f758–766. Splat et réaction après contact, sans ajouter un autre effet. | open |
| [14](review_v3/defects/14_sequence.jpg) | 24,57–25,27 / f737–758 | 9 | Bord de porte supérieure dans le front ; bac devant le bras/flanc assis. | MEDIUM | `CAMS[9]` regard d'installation : décaler légèrement l'axe vers la droite écran pour séparer tête et bord du freezer, en conservant l'ouverture principale à 2,05 déjà utile la nuit. Si un seul bac reste devant le bras, masquer seulement cet élément pendant ce regard. Vérifier f737/f745/f757 et conserver beurre+bac au contact ; aucun changement global de profondeur. | open |
| [25](review_v3/defects/25_sequence.jpg) | 47,93–48,80 / f1438–1464 | 17 | Prise reconnue, mais ni fiche branchée ni câble lisible jusqu'au moteur ; énergie figurée par des éclats superposés. | MEDIUM | `world.ts` / case17 : réorienter le **cordon existant de F1** pour relier le dos de la prise visible au dôme, sur le côté exposé ; faire suivre l'impulsion à ce même trajet. Ajuster le seul cadrage électrique de CAMS[17] pour distinguer départ et arrivée. Critère à 270×480 : prise ≥18 px, câble ≥2 px et trajet continu visible avant le burst. Garder la secousse NONSTOP. | open |
| [27](review_v3/defects/27_sequence.jpg) | 53,60–54,20 / f1608–1626 | 19 | Une seule fiche, mais aucun cordon suivi jusqu'au spare ; petit objet qui paraît détaché de la machine. | MEDIUM | `world.ts` base19 : masquer uniquement la fiche fixe, **réutiliser et mettre à jour le cordon existant entre sortie compresseur et `pl`**, recalculé à chaque frame. Garder fiche dessinée et contact main actuel. À la libération/départ, faire descendre le bout libre vers le sol au lieu de supprimer toute la liaison. Ne pas recréer une deuxième fiche. | open |
| [28](review_v3/defects/28_sequence.jpg) | 54,27–54,57 / f1628–1637 | 19 | La caméra précède le coureur ; tête/torse coupés à droite puis presque entièrement hors champ avant la destination. | HIGH | `CAMS[19]` : pendant f1626–1638, viser d'abord **la position animée du héros**, puis rejoindre la cible de poussée quand il est arrivé. Conserver le fov élargi existant ; corriger le centre du suivi plutôt que l'élargir encore. Critère : tête et torse entiers avec marge pendant toute la course, puis mains dans le champ à l'arrivée. Garder le claquement pendant son passage. | open |
| [30](review_v3/defects/30_sequence.jpg) | 54,60–55,13 / f1638–1654 | 19 | Appui de quatre frames ajouté, mais derrière le caisson ; moitié du visage et mains encore masquées au départ de bascule. | HIGH | Case19 / CAMS[19] : dégager la **silhouette et le segment bras→cible `C`** du bord gauche du caisson dans ce cadrage ; ajuster localement côté caméra et position du pousseur, en recalculant la même cible projetée. Montrer les mains pendant les quatre frames précédant la rotation. Garder arrivée, pas et contact couchés f1661–1682 ; ne pas refaire toute la poussée. | open |
| [32](review_v3/defects/32_sequence.jpg) | 63,30–63,60 / f1899–1908 | 22 | Rien ne se décolle visiblement sur UGLIEST ; l'animation reste sur une face cachée. | MEDIUM | `world.ts` base22 : amener **une seule bande existante** sur la face extérieure visible du carton, côté caméra, puis faire relever son extrémité autour du point collé. Garder la même animation courte. Dans CAMS[22], achever le dernier rapprochement avant f1902 pour lire bande/carton, héros encore présent. Critère : changement de silhouette du bout libre identifiable à 270×480, sans dépendre du « ! ». | open |
| [33](review_v3/defects/33_comparaison.jpg) | 62,23–63,20 / f1867–1896 | 22 | **Nouveau :** la correction qui récupère la clim voisine coupe le bord droit du frigo bricolé ; comparaison incomplète et héros réduit. | MEDIUM | `CAMS[22]` deuxième regard : centrer l'ensemble des **deux appareils** avec une marge des deux côtés, à distance actuelle ; n'élargir le fov que du strict nécessaire si le recentrage ne suffit pas. Remonter/réduire la pelouse pour garder une échelle de lecture utile. Vérifier f1872/f1876/f1890 : aucune boîte coupée et héros identifiable. Ne pas revenir au cadrage anim2 qui coupait la clim voisine. | open |

### Ordre minimal de correction

**D'abord #12–14 ensemble** : entrée, masque, puis pied–beurre, en préservant le gros plan de fonte du plan11. **Puis #28 et #30 ensemble** : suivi du héros et dégagement des mains dans le même plan19. Vérifier leurs effets sur le claquement accepté, sans y ajouter une prise de poignée.

Ensuite finir les trajectoires d'objets **#3/#7/#27**, les appuis **#9**, la prise encore cachée **#10**, et la liaison d'énergie **#25**. Terminer **#32/#33** dans la même caméra extérieure : comparaison des deux appareils entière, puis détail réellement visible sur UGLIEST.

Aucune nécessité démontrée de changer voix, texte, durée, décors, hook, musique future ou bibliothèque. Le dynamisme vient ici de gestes et de cadrages qui aboutissent ; les effets déjà présents suffisent pour porter leurs mots.

## Ce qui n'a pas pu être vérifié

- **Pas d'écoute indépendante ni de lecture audiovisuelle temps réel.** Diction, attaques acoustiques et précision des timestamps non validées. Synchronisation confrontée à l'index de mots, pas attestée à l'oreille. Absence de SFX, musique et sous-titres prévue pour cet animatic : pas un défaut.
- **Pas de master 1080×1920, d'export sous-titré ni de vrai test auprès d'un spectateur sur téléphone.** Le test de lecture repose sur des images à 270×480 ; finesse finale, compression de plateforme et futurs masques des sous-titres restent à contrôler.
- **Pas de comparaison directe aux vidéos privées du style.** Le verdict de proximité repose sur les règles écrites relues.
- **Aucun correctif appliqué, aucun rendu ni test de production lancé.** Après correction, reprendre les mêmes séquences : surtout f726–733, f752–766, f1626–1654 et f1867–1908. Une cible de main présente dans le code ne valide pas son contact si la porte la masque dans le MP4.
- Les métriques vérifient l'activité de l'image, pas la causalité ni l'agrément du mouvement à vitesse réelle. **Risque principal restant : des actions comprises grâce à la voix mais pas entièrement visibles au premier visionnage muet.**
