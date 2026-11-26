# Defects, round 4 — He Heated His Kitchen With an Open Fridge

Fichier revu : `~/remotion-shorts/out/fridge/anim5_voice.mp4`. Empreinte **SHA-256 `c17cc84b12cfb014c3c534f97a665f61c904a03f79cc0ca70d02e6150769a8b9`**, calculée sur le MP4.

**Progrès confirmés, image encore non verrouillable.** Sur les **6 défauts ouverts au round 3 : 3 corrigés (#14, #27, #34), 1 partiellement corrigé (#25), 2 non corrigés (#10, #30)**. « Non corrigé » signifie que le critère visible reste manqué, même si le personnage a bien été déplacé. **3 défauts antérieurs restent actifs : 1 HIGH, 2 MEDIUM.** Deux points supplémentaires concernent le look extérieur demandé : **#35 MEDIUM, #36 MEDIUM**. Au total : **5 points actifs, 1 HIGH et 4 MEDIUM**.

Les choix acceptés **#1, #2, #4, #11 et #29 ne sont pas rouverts**. Les défauts clos restent clos, sauf régression démontrée ; aucune autre régression indépendante confirmée sur cette passe. Absence de SFX, musique et sous-titres : état prévu, pas un défaut.

**Écritures limitées à `review_v5/` et au présent rapport. Aucun code, voix, script de production ou fichier vidéo modifié ; aucun rendu Remotion lancé.** Les correctifs proposés ne sont pas exécutés.

Gravité : **HIGH** = bug visuel manifeste ou action décisive perdue ; **MEDIUM** = contact, explication, gag ou qualité visuelle demandée insuffisants ; **LOW** = finition.

## Preuves et méthode

Relecture, dans l'ordre demandé, de `~/.claude/skills/cartoon-3d-short/SKILL.md`, de **DENSITY « Review » / « Light and shadow »**, puis de **STAGING « Contacts, groups and repeated scenes »**. Lecture de `mistakes_round_3.md`. Les constats viennent du MP4 ; lecture seule des portions utiles de `cast.ts`, `story.ts`, `toon.ts`, `kitchen.ts`, `lights.ts` et `grade.ts` pour préciser les retouches. Un commentaire de code ne prouve pas la visibilité du contact.

- Source : **540×960, H.264, 30 i/s, 1 951 images**, f0–f1950 ; durée vidéo **65,0333 s**, conteneur **65,09 s**, **15 580 180 octets**. Voix AAC mono 48 kHz. Une image de moins qu'anim4 ; pas de rupture finale visible attribuable à cette différence.
- Extraction effectuée moi-même : **toutes les images natives à 30 i/s** dans [frames30](review_v5/frames30/), couvrant donc intégralement les corrections et les plans 21–22.
- **326 images à 5 i/s**, f0, f6…f1950, dans [frames5](review_v5/frames5/). **22 planches, toutes ouvertes et examinées**, une par plan, dans [sheets5](review_v5/sheets5/) ; vignettes **270×480**.
- **20 planches consécutives à 30 i/s, toutes ouvertes et examinées**, dans [sheets30](review_v5/sheets30/), **697 images distinctes** : f585–777, f1278–1373, f1418–1500, f1596–1704, **f1735–1950 sans trou**. Vignettes 180×320 pour suivre l'ordre des actions ; validation des contacts complétée en natif, pas sur ces seules petites images.
- **6 séquences ciblées à 270×480** et **8 comparaisons anim4/anim5 à 540×960 par image**, dans [defects](review_v5/defects/). Même numéro de frame de chaque côté ; les « avant » viennent des extractions conservées du round 3.
- Contrôles natifs, notamment **f654, f658, f737, f756, f1436, f1449, f1452, f1628, f1638, f1644, f1752, f1806, f1876, f1908** ; autres frames natives visibles dans les comparaisons. [Planche intérieur/extérieur](review_v5/look_comparison.jpg).
- Traces : [index des planches](review_v5/sheet_index.json), [index des preuves](review_v5/evidence_index.json), [plans](review_v5/shots.json), [probe](review_v5/probe.json), [empreinte](review_v5/source.sha256), [échantillons colorimétriques](review_v5/colour_samples.json), [journal de décodage](review_v5/decode_errors.txt).
- **Examen visuel séquentiel ; pas de lecture audiovisuelle temps réel ni d'écoute indépendante revendiquée.** Les références aux mots forts utilisent `words_index.txt`. Le confort du mouvement à vitesse normale et l'attaque acoustique exacte ne sont pas validés.

**Mesures recalculées sur anim5 :** [alive](review_v5/alive.txt) **PASS** : mort **0,5 %**, quasi immobile **1,8 %**, plus longue immobilité **0,27 s**. Une plage quasi immobile de **62,53 à 63,07 s**, examinée : lecture des deux appareils, tenue utile. [Density](review_v5/density.txt) : fixe **0,5 % PASS**, mouvement faible **0,6 % PASS**, **28 looks PASS**, look dominant **16,9 % PASS** ; intervalle moyen entre changements **2,4 s FAIL**, changement médian **25,9/1000 FAIL**. Le détecteur compte 27 segments, pas les 22 plans narratifs. Seuils indicatifs sur cet animatic sans sous-titres ; ces deux FAIL ne motivent pas à eux seuls de nouvelles coupes ni des particules supplémentaires.

## 1. Verdict technique — trois corrections validées, contacts encore bloquants

**#14 est corrigé.** À f737, f750 et f756, la porte supérieure ne traverse plus la tempe ; le bac médian ne coupe plus l'avant-bras et le flanc. La pose assise, le rapprochement sur le pied et le contact avec le beurre restent lisibles. Les plans de nuit et de réveil conservent le dégagement : f798–822 et f828–846.

**#27 est corrigé.** La fiche reste tenue à f1625, se détache à partir de f1626 puis descend pendant le départ du héros, f1627–1631 ; elle atteint sa position basse vers f1632. Le cordon suit. Le suivi caméra l'emmène ensuite hors champ : sa persistance n'est pas démontrée au-delà du champ, mais il n'y a plus le saut tenue→sol d'une frame du round 3. La chute courte convient au départ rapide.

**#34 est corrigé.** Plus de boutons sur les profils des plans 7 et 16, notamment f606 et f1326, ni sur le profil de poussée f1644. Pas de nouvelle refonte du costume demandée.

**#10 reste non corrigé :** le héros est effectivement devant le panneau, mais son propre torse cache maintenant la poignée et la main. À f654–658, on voit le bras pendant à gauche de l'image et aucune prise identifiable à droite. La porte commence à bouger ; le premier bout de main visible apparaît vers f659, quand elle est déjà ouverte. Le masque a changé de responsable, le contact initial manque toujours.

**#30 reste non corrigé sur le critère de verrouillage :** le corps et le visage sont bien dégagés, mais à f1638/f1644/f1647, les deux traits de bras montent vers le bord supérieur gauche du frigo, presque dans la ligne des cheveux. Les extrémités des mains ne sont pas distinctes du freezer et de la tête. La bascule arrive f1647–1650 ; l'appui devient identifiable ensuite, notamment f1656–1662. Le déplacement en profondeur ne suffit donc toujours pas. L'amélioration de silhouette est réelle ; ce verdict ne signifie pas une nouvelle régression par rapport au round 3.

**#25 est partiellement corrigé :** prise et dôme se séparent effectivement dans la vue oblique, f1444–1464. Mais **avant l'impulsion**, f1434–1438, la prise reste sur le dôme ; ensuite le trajet se réduit surtout à une diagonale pâle sur le moteur et à une jonction près du boîtier. À 270×480, la séparation des objets se lit mieux que leur connexion. Le gros montant bleu au premier plan réduit encore la place donnée au départ du trajet. L'éclat suit une direction, sans fournir la lecture nette prise→cordon→moteur demandée au round 3.

**Acquis conservés :** journal tenu, minuteur retiré avec la main, profils et pas des plans 7/16, descente assise sans saut vertical de tête, pied gauche vers beurre, détail de fonte, schémas continus, portefeuille, course cadrée, poussée couchée, comparatif final et coin du scotch. Aucun défaut de décodage signalé par ffmpeg.

## 2. Verdict lisibilité — récit clair, cause de deux gestes toujours cachée

À taille téléphone, le fil chaleur → soulagement bref → deux frigos → installation absurde → transfert de chaleur → dépense → expulsion dehors reste compréhensible. Les corrections #14 et #27 suppriment deux ruptures locales. **L'ouverture du second frigo et le début de la bascule se comprennent encore par leur résultat, plutôt que par une prise visible.** La liaison électrique est mieux disposée, encore trop faible pour une explication autonome en muet.

| Plan / temps source | Lecture muette à 270×480 |
|---|---|
| 1 · 0,00–2,97 | Hook et chat conservés ; choix acceptés inchangés. |
| 2 · 2,97–6,53 | Canicule, journal-éventail et four lisibles ; tenue du journal conservée. |
| 3 · 6,53–9,67 | Ouverture et petit saut conservés. |
| 4 · 9,67–13,97 | Froid aux pieds, « 10 », retrait et plaisir : acquis. |
| 5 · 13,97–17,80 | Horloge, thermomètre et dépit : acquis. |
| 6 · 17,80–19,70 | Un frigo puis idée d'en prendre deux : clair. |
| 7 · 19,70–21,40 | Effort et pas de profil conservés ; boutons supprimés. |
| 8 · 21,40–22,57 | Porte ouverte et joie claires ; prise initiale cachée par le héros, #10. |
| 9 · 22,57–25,93 | Freezers, saut/repli, assise et pied sur le beurre : lisibles ; masques #14 résolus. |
| 10 · 25,93–27,47 | Moteur puis sommeil : acquis ; tête dégagée. |
| 11 · 27,47–29,77 | Réveil, fonte et dégoût : acquis. |
| 12 · 29,77–32,23 | Contraste froid devant/chaleur derrière et réaction : acquis. |
| 13 · 32,23–35,67 | Tampon puis prélèvement de chaleur : acquis. |
| 14 · 35,67–38,97 | Descente, pompe et sortie arrière suivies. |
| 15 · 38,97–42,73 | Retour de chaleur dans la même pièce : acquis. |
| 16 · 42,73–45,80 | Balayage et dépôt du balai conservés ; boutons supprimés. |
| 17 · 45,80–50,03 | Moteur continu puis apport électrique et chaleur : intention claire, raccord du cordon encore faible, #25. |
| 18 · 50,03–53,33 | Portefeuille, billets, dépense et dépit : acquis. |
| 19 · 53,33–56,67 | Débranchement et chute suivie de fiche corrigés ; course cadrée. Contact de bascule encore invisible, #30. |
| 20 · 56,67–57,83 | Dernière bande pressée : acquis. |
| 21 · 57,83–59,80 | Arrière chaud et flèche vers dehors : clair ; meilleur volume lumineux. |
| 22 · 59,80–65,03 | Célébration, deux appareils entiers, scotch et salut conservés. Sol et ombre prennent trop de poids au large, #35/#36. |

### Tenues de plus de 0,5 s : ce que le spectateur regarde

Bornes visuelles approximatives ; une tenue de composition n'est pas un freeze. **Une seule plage quasi immobile ≥0,5 s selon alive**, distinguée ci-dessous. Pas de nouvelle attente vide bloquante identifiée.

| Temps / frames | Plans | Objet du regard et décision |
|---|---:|---|
| 1,13–2,87 / f34–86 | 1 | Dépit et témoin chat : choix accepté. |
| 3,47–4,60 / f104–138 | 2 | Soleil satisfait et chaleur : préparation du four. |
| 7,83–9,53 / f235–286 | 3 | Préparation puis plaisir après le petit saut. |
| 10,27–11,27 / f308–338 | 4 | Froid sur les pieds puis dissipation. |
| 12,17–13,10 / f365–393 | 4 | Lecture du « 10 », retrait commun, plaisir. |
| 14,10–14,90 / f423–447 ; 15,60–16,20 / f468–486 | 5 | Horloge active puis attente du verdict thermique. |
| 23,30–23,83 / f699–715 | 9 | Freezers ouverts, froid et satisfaction ; choix #11 conservé. |
| 24,43–25,03 / f733–751 | 9 | Installation avant le pied ; tête et bras maintenant dégagés. |
| 26,67–27,30 / f800–819 | 10 | Sommeil et z : conséquence nocturne. |
| 27,73–28,30 / f832–849 | 11 | Réveil avant le détail de fonte. |
| 32,43–33,70 / f973–1011 | 13 | État initial du schéma avant le tampon puis transfert. |
| 45,93–47,80 / f1378–1434 | 17 | Compresseur, arcs et accent NONSTOP ; tenir la continuité, améliorer seulement #25. |
| 57,97–59,73 / f1739–1792 | 21 | Chaleur qui s'échappe puis flèche. |
| 60,00–61,23 / f1800–1837 | 22 | Fierté et confettis. |
| 62,40–63,27 / f1872–1898 | 22 | Lecture des deux machines. **Plage alive 62,53–63,07 s, f1876–1892 environ : tenue justifiée.** Pas d'effet supplémentaire pour la faire disparaître du détecteur. |
| 64,40–65,00 / f1932–1950 | 22 | Salut, chaleur persistante et scotch déjà relevé. |

## 3. Verdict proximité avec le style — intérieur convaincant, extérieur amélioré mais encore trop graphique au sol

**Le réglage summer est une amélioration nette par rapport à anim4.** La façade n'est plus un aplat gris-beige ; son éclairage latéral, le rose du voisin et les volets bleus produisent une image plus accueillante. Le frigo éclaire réellement son entourage en orange. Le ciel reste bleu, les peaux lisibles et claires. **Je garderais cette direction.** En revanche, elle n'atteint pas encore partout l'équilibre « vif, réaliste et beau » demandé : au large, le vert acide, le bandeau orange du toit et la grosse ombre turquoise dominent des éléments narratifs devenus petits.

[Comparaison intérieur/extérieur](review_v5/look_comparison.jpg), [anim4/anim5 f1876](review_v5/defects/35_comparison.jpg), [anim4/anim5 f1908](review_v5/defects/36_comparison.jpg). Pas de nouvelle comparaison directe aux vidéos privées : jugement selon les références écrites et les images du film, sans note globale.

### Extérieur contre intérieur : valeurs, couleurs, ombres et lumière

| Critère | Intérieur, plans 2–20 | Extérieur summer, plans 21–22 | Plus petit correctif / décision |
|---|---|---|---|
| **Hiérarchie des valeurs** | Cuisine claire mais organisée par les contours, les volumes blancs des frigos, le carrelage et les ombres. Garage f606 : zones sombres et faisceaux ; nuit f810 : source froide localisée. Les changements de régime donnent du relief. | f1752/f1806 : soleil, ombre de façade et halo distinguent enfin des zones. f1876/f1908 : le très grand écart pelouse claire/ombre sombre attire l'œil dans le bas ; l'ombre est une des plus fortes formes de l'image. **Le problème n'est plus un manque général de contraste.** | Conserver exposition et contraste de summer. Baisser localement la luminance de l'herbe au soleil d'environ **10–15 %** comme point de départ ; modifier la forme de l'ombre (#36), sans éclaircir toutes les ombres de la scène. |
| **Palette principale** | Jaune chaud, menthe et bleu des meubles ; blanc des personnages/frigos comme respiration. Garage et nuit refroidissent le film sans colorer tout le monde à l'identique. | Façade sable/pêche et voisin vieux rose : harmonieux. Le bleu du ciel et des volets les équilibre. À f1752, la teinte de l'ombre sur le mur se lit taupe/mauve, pas bleu-violet vif : c'est compatible avec un matériau sable sous lumière froide. | **Conserver sable, rose, ciel et volets.** Ne pas pousser globalement la saturation, le bleu des ombres ou l'orange du soleil. |
| **Saturation secondaire** | Le carrelage est vif, mais son alternance avec le crème et les objets blancs répartit la couleur ; le garage offre une respiration moins saturée. | À f1876, la pelouse éclairée reste jaune-vert très vif ; le toit est un orange presque pur, continu. Les grandes surfaces vert/orange/bleu se concurrencent davantage que les couleurs de la cuisine. **La pelouse était déjà trop vive dans anim4 : défaut signalé ici dans le nouveau périmètre, pas régression inventée.** | #35 : seulement `lawnTex()` et le matériau `roofTiles`. Herbe un peu moins jaune et moins saturée (**−15 à −20 %** de saturation comme essai) ; réduire les brins clairs avant de foncer davantage toute la texture. Toit vers terre cuite, **−15 à −20 %** de saturation comme essai. Pas de changement des autres décors. |
| **Ombres et modelé** | Les stores/faisceaux et les appareils donnent des ombres liées à des formes identifiables ; ils organisent l'espace. | Les ombres de toit et de clim sont directionnelles et utiles. En revanche, f1860–1950, le feuillage hors champ donne surtout une **grosse masse pleine à lobes arrondis**, au bord dur. La texture d'herbe reste dedans, mais presque pas de trous de lumière : lecture « silhouette de boules », pas feuillage fin. Aucun motif de feuilles convaincant ne traverse le mur dans les plans revus. | #36 : dans le seul arbre ajouté, espacer/réduire les amas existants pour ouvrir des trous ; orienter sa projection vers un bord de façade ou une zone périphérique. Garder le centre héros–appareil dégagé. Si la masse reste pleine, retirer quelques amas avant d'ajouter de la géométrie. Ne pas changer la shadow map globale. |
| **Lueur de la grille** | Les lueurs froides des frigos et chaudes de l'arrière justifient les changements de teinte. | f1752 : reflet pêche/orange sur le dessous de fenêtre et la façade ; chaleur visible. f1806 : même famille chaude que le soleil, mais les volutes et contours suffisent à localiser la source. Le halo ne dévore pas le visage. | **Conserver.** Si la façade devient uniformément orange après les deux retouches ci-dessus, réduire seulement le rayon extérieur de la lumière locale (actuellement 2,8), pas l'exposition du plan. Ce réglage conditionnel n'est pas un troisième défaut ouvert. |
| **Profondeur / flou** | Flou utile sur certains rapprochés, profondeur portée par appareils et mobilier. | Léger flou visible sur les zones éloignées et le premier plan ; l'appareil reste défini. Au large, la séparation des plans dépend surtout des valeurs, car la façade est frontale. | Conserver le flou. **Pas de flou supplémentaire** pour camoufler l'herbe ou la grosse ombre ; réparer leurs couleurs et leur forme. |

Les pourcentages ci-dessus sont des **points de départ d'essai, pas des réglages rendus ou garantis**. Critère final : à 270×480, le regard atteint d'abord héros/grille et le comparatif, puis le jardin ; l'extérieur reste ensoleillé et vivant.

**Appui mesuré, sans transformer une préférence esthétique en seuil absolu :** sur les régions documentées à f1876, l'herbe au soleil a **Y′ médian 0,632 / saturation HSV 0,792**, contre **0,324 / 0,584** dans la grosse ombre ; le toit **saturation 0,890**. Le voisin rose est à **0,314** de saturation. Le papier peint intérieur f162 atteint lui aussi **0,761** : la saturation seule n'est donc pas le défaut ; ce sont sa surface, sa teinte et sa concurrence avec le sujet. **Y′ est ici une mesure sur le JPEG sRGB décodé, pas une luminance linéaire ni une exposition physique.** Les régions exactes sont dans [colour_samples.json](review_v5/colour_samples.json).

### Dynamisme, comédie et mots forts

Profils, changement de régime nocturne, schémas, réaction au beurre, portefeuille et scotch maintiennent la variété. La suppression des masques #14 rend le gag assis plus propre. La nouvelle chute de fiche respecte enfin tenue → libération → déplacement. Rien ne justifie une reprise générale de la caméra ou du montage.

Repères visuels d'après `words_index.txt`, sans nouvelle validation acoustique :

| Mot / frame | Image d'anim5 | Verdict |
|---|---|---|
| HEATED f7 ; FRIDGE f55 ; HOTTEST f100 ; OVEN f183 | Accents chaud/froid, chat et cadre du four conservés. | Acquis. |
| TEN f355 ; WORKS f396 | Lecture puis retrait du minuteur avec la main. | Acquis. |
| DRAGS f600 ; TOO f660 | Effort de profil puis deuxième porte. | Boutons retirés ; contact initial #10 toujours caché. |
| FREEZERS f690 ; CLIMBS f723 ; BUTTER f762 | Freezers, installation et pied vers la motte. | #14 corrigé ; acquis #12/#13 conservés. |
| MELTED f861 ; HOTTER f944 | Fonte puis grille chaude et réaction. | Acquis. |
| HEAT f1050 ; BACK f1150 ; IN f1263 | Trajet explicatif continu. | Acquis. |
| OTHER f1354 | Fin du balayage puis dépôt. | Acquis ; profil sans boutons. |
| NONSTOP f1399 ; ELECTRICITY f1442 ; EXTRA f1472 | Secousse, impulsions puis chaleur. | Séparation latérale arrive pendant l'accent électrique ; trajet #25 encore faible. |
| UNPLUGS f1609 ; SHOVES f1644 | Débranchement et chute suivie ; effort de profil. | #27 corrigé ; prise de poussée #30 manquée. |
| GAP f1721 ; OUTSIDE f1765 | Bande pressée, chaleur sortante puis flèche. | Acquis. |
| AIR CONDITIONER f1865–1868 ; UGLIEST f1902 | Deux appareils entiers puis bout de scotch relevé. | #33/#32 conservés ; hiérarchie du décor à calmer. |

## Contrôle de chacun des 6 défauts ouverts au round 3

Les numéros et le périmètre sont conservés. Les verdicts décrivent le résultat à l'écran.

| # | Time (s) / frame | Shot | Verdict round 4 | Constat dans anim5 |
|---:|---|---:|---|---|
| [10](review_v5/defects/10_comparison.jpg) | 21,77–22,07 / f653–662 | 8 | **Non corrigé** | Héros bien rapproché, mais son torse masque maintenant main et poignée. À f654/f658 aucune prise distincte ; bout de main visible vers f659 après le départ de porte. [Séquence](review_v5/defects/10_sequence.jpg). |
| [14](review_v5/defects/14_comparison.jpg) | 24,57–25,27 / f737–758 | 9 | **Corrigé** | Tempe dégagée à f737/f750, bac médian retiré devant le bras et le flanc à f737/f756. Pied/beurre et raccords nuit/réveil préservés. [Séquence](review_v5/defects/14_sequence.jpg). |
| [25](review_v5/defects/25_comparison.jpg) | 47,80–48,80 / f1434–1464 | 17 | **Partiellement corrigé** | Vraie séparation prise/dôme dans la vue latérale, f1444–1464. Avant l'impulsion f1436, superposition persistante ; à f1449/f1452, surtout une diagonale pâle sur le dôme, pas un trajet sombre bien détaché à taille téléphone. [Séquence](review_v5/defects/25_sequence.jpg). |
| [27](review_v5/defects/27_comparison.jpg) | 54,17–54,40 / f1625–1632 | 19 | **Corrigé** | Fiche tenue f1625, début de libération f1626, descente intermédiaire f1627–1631 avec cordon ; arrivée basse vers f1632. Plus de téléportation directe au sol. [Séquence](review_v5/defects/27_sequence.jpg). |
| [30](review_v5/defects/30_comparison.jpg) | 54,60–55,10 / f1638–1653 | 19 | **Non corrigé** | Corps plus proche et dégagé, mais mains non distinctes du bord du freezer/de la tête pendant la préparation f1638–1647. Les bras montent derrière la silhouette ; prise lisible seulement après début de bascule. Aucun appui sans ambiguïté sur quatre frames avant rotation. [Séquence](review_v5/defects/30_sequence.jpg). |
| [34](review_v5/defects/34_comparison.jpg) | 19,70–21,40 ; 42,73–45,03 / f591–641 ; f1282–1351 | 7,16 | **Corrigé** | Boutons supprimés, notamment f606 et f1326 ; profils et mains aux accessoires conservés. Même suppression constatée en poussée f1644. [Séquence](review_v5/defects/34_sequence.jpg). |

## Nouveaux défauts et effets secondaires des corrections

- **#35, MEDIUM : concurrence excessive des couleurs secondaires extérieures.** Principalement f1866–1950, plan 22 ; herbe déjà très vive dans la bande basse du plan 21, f1740–1788. Pelouse jaune-vert et toit orange accaparent le large, alors que les façades ont maintenant une palette agréable. **Nouveau constat dans le périmètre demandé, pas nouvelle régression sur la pelouse ou le toit : ils étaient déjà trop saturés dans anim4.** La correction summer résout surtout le mur fade. [Comparaison f1876](review_v5/defects/35_comparison.jpg).
- **#36, MEDIUM : nouvelle ombre de feuillage en masse compacte.** Visible dès le recul vers f1860 puis dominante au premier plan f1876/f1908/f1950. Le bleu-vert profond donne du contraste, mais les lobes pleins et la limite nette ne produisent pas le feuillage ajouré annoncé ; ils occupent une part disproportionnée de l'image finale. **Effet nouveau du réglage extérieur**, à corriger localement dans les objets qui projettent l'ombre. [Comparaison f1908](review_v5/defects/36_comparison.jpg).
- **#10 : masque déplacé de la porte au torse**, même défaut, pas de nouveau numéro.
- **#25 : montant bleu envahissant dans l'axe latéral**, facteur du même défaut de lecture, pas de numéro supplémentaire ni demande de refaire tout le plan.
- **Pas d'autre nouveau défaut indépendant confirmé.** Les fondus, le passage déjà accepté devant la porte et les choix fermés ne sont pas recyclés en nouveaux problèmes.

## Relevé des défauts restants — une ligne par défaut actif

Fichiers sous `~/remotion-shorts/src/videos/fridge/`. **Retouches proposées seulement.** Les critères à l'écran priment ; les valeurs d'essai ne garantissent pas leur résultat avant une nouvelle vérification.

| # | Time (s) / frame | Shot | Problem (what the viewer sees) | Severity | Fix (smallest specific change) | Status |
|---:|---|---:|---|---|---|---|
| [10](review_v5/defects/10_sequence.jpg) | 21,77–22,07 / f653–662 | 8 | La porte démarre sans main/poignée visibles ensemble : le torse du héros les recouvre. | MEDIUM | `cast.ts` case8 : conserver l'avancée côté caméra mais **décaler latéralement le héros par rapport à la poignée**, jusqu'à placer la main hors du contour du torse en projection. Garder `f2Handle()` et `hp8` communs à la projection. Contrôler main ET poignée à f654–657 avant départ, puis f658–660 ; préserver ouverture et joie. | open |
| [25](review_v5/defects/25_sequence.jpg) | 47,80–48,80 / f1434–1464 | 17 | Prise séparée trop tard ; liaison surtout pâle et confondue avec le dôme. Gros montant bleu qui réduit la zone utile. | MEDIUM | `story.ts` CAMS[17] : arriver dans l'axe oblique **avant f1436**, en cadrant les deux extrémités à droite du montant. `cast.ts` case17 : déporter le cordon existant sur un côté exposé et y faire suivre l'impulsion. Viser un trajet sombre continu d'au moins **2 px à 270×480**, départ/arrivée distincts avant l'éclat ; ajuster localement l'épaisseur si nécessaire, sans changer tous les cordons du film. | open |
| [30](review_v5/defects/30_sequence.jpg) | 54,60–55,10 / f1638–1653 | 19 | Le héros pousse sans extrémités de mains identifiables avant la bascule ; les bras montent derrière tête/freezer. | HIGH | `cast.ts` case19 : **abaisser le point local de contact C sur le caisson, sous le niveau du visage**, puis conserver son suivi pendant la rotation. Le rapprochement seul a échoué : valider d'abord la projection épaule→avant-bras→point sombre de main, dégagée du contour de tête et du bord du freezer. Conserver la course et la caméra si ce déplacement local suffit. Objectif : une prise indiscutable sur ≥4 frames avant rotation, f1642–1646, puis suivie pendant la bascule. | open |
| [35](review_v5/defects/35_comparison.jpg) | 58,00–59,60 ; 62,20–65,00 / f1740–1788 ; f1866–1950 | 21,22 | Pelouse jaune-vert et toit orange trop dominants face au petit héros et au comparatif ; rendu plus agressif que le sable/rose des façades. | MEDIUM | `kitchen.ts` : uniquement `lawnTex()` et `roofTiles`. Calmer d'abord les brins clairs jaunes, baisser saturation de l'herbe d'environ 15–20 % et luminance éclairée de 10–15 % comme essai ; toit légèrement plus terre cuite, saturation −15–20 % comme essai. Garder summer, façades et grade global. Vérifier f1752/f1876/f1908 à 270×480. | open |
| [36](review_v5/defects/36_comparison.jpg) | 62,00–65,00 / f1860–1950 | 22 | Nouvelle ombre de feuillage en gros lobes pleins, placée au premier plan ; le contraste attire le regard au jardin. | MEDIUM | `kitchen.ts`, seul arbre ajouté : espacer/réduire quelques amas pour laisser passer du soleil, puis déplacer sa projection vers le bord du jardin ou une portion périphérique du mur. Garder la direction solaire et les ombres architecturales. Critère : ombre ajourée, secondaire au duo héros–grille, sans couvrir le scotch ; aucune refonte de l'éclairage global. | open |

### Ordre minimal de correction

**#30**, puis **#10** : corriger les points de contact en projection, sans répéter un simple rapprochement en profondeur. Achever **#25** avant le passage de l'impulsion. Terminer le look demandé par **#35 et #36**, deux retouches du décor extérieur seulement. **Ne pas retoucher #14, #27 et #34**, désormais validés.

Aucune nécessité démontrée de changer voix, texte, durée, hook, rythme général ou schémas. Le preset summer mérite d'être conservé ; ni une hausse globale du contraste ni une nouvelle hausse de saturation ne résoudraient ce qui reste.

## Ce qui n'a pas pu être vérifié

- **Pas d'écoute indépendante ni de lecture audiovisuelle temps réel.** Diction, confort des mouvements à vitesse normale et synchronisation acoustique fine ne sont pas validés. Les séquences consécutives permettent d'inspecter préparation/contact/conséquence, sans être présentées comme une lecture fluide.
- **Pas de master 1080×1920, de sous-titres brûlés, de SFX ou de mix final à contrôler.** La revue ne valide pas la future compression de plateforme, les détails fins du master ou le placement des sous-titres.
- **Pas de comparaison directe aux vidéos privées, ni de test avec un nouveau spectateur sur téléphone.** Contrôle analytique en natif et à 270×480, fondé sur les références écrites.
- **Aucun correctif appliqué, aucun rendu Remotion lancé.** Les proportions de réglage proposées restent à confirmer sur le prochain MP4 ; les métriques ne valident pas les contacts ni la qualité esthétique à elles seules.

## Recommandation de verrouillage

**NON : ne pas verrouiller l'image pour passer au son et au rendu final.**

**Blocage principal : #30, l'appui initial qui déclenche la bascule reste invisible.** Achever aussi **#10, main–poignée**, et **#25, trajet électrique avant et pendant l'impulsion**. Pour répondre au niveau de finition extérieur demandé, calmer **#35, pelouse/toit**, et ajourer/replacer **#36, ombre de feuillage**. La nouvelle façade et sa lumière chaude sont à conserver.

Recontrôler ensuite seulement f653–662, f1434–1464, f1638–1662 et f1735–1950, avec conservation des acquis f737/f756, f1625–1632 et f1872–1908. Le risque actuel est de faire porter par le futur son deux actions dont le contact manque encore, puis de figer une fin où le décor attire plus que le gag.
