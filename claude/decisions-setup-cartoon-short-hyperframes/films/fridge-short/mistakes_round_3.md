# Defects, round 3 — He Heated His Kitchen With an Open Fridge

Fichier revu : `~/remotion-shorts/out/fridge/anim4_voice.mp4`. Empreinte **SHA-256 `d6987886f72d77eeb56a2a3b9df1df87fa613e88ce9f1758abbf0de1bebb3915`**, calculée directement sur le MP4.

**Progrès nets ; image encore non verrouillable.** Sur les **13 défauts actifs du round 2 : 8 corrigés, 3 partiellement corrigés, 2 non corrigés**. Il reste **5 points actifs**, dont **1 HIGH et 4 MEDIUM**, plus **1 nouveau défaut LOW (#34)**. Le détail de la libération de la fiche reste dans #27, sans multiplier les numéros pour un même geste.

Les choix acceptés **#1, #2, #4, #11 et #29 ne sont pas rouverts**. Les autres points clos au round 2 n'appellent pas de nouveau correctif sur cette passe. Absence de SFX, musique et sous-titres : état prévu de cet animatic, pas un défaut.

Aucun code, fichier de voix, script de production ou fichier vidéo modifié ; aucun rendu Remotion lancé. Écritures limitées à `review_v4/` et au présent rapport. Tous les correctifs ci-dessous sont proposés, non exécutés.

Gravité : **HIGH** = bug visuel manifeste ou action décisive perdue ; **MEDIUM** = contact, explication ou gag insuffisamment lisible ; **LOW** = finition. Numérotation du round 2 conservée ; nouveau point à partir de 34.

## Preuves et méthode

Relecture du skill demandé `~/.claude/skills/cartoon-3d-short/SKILL.md`, de **DENSITY : Review / Action / Effects and explanations**, puis de **STAGING : Comedy and acting / Contacts, groups and repeated scenes**. Lecture de `mistakes_round_2.md` et `words_index.txt`. Les constats reposent sur les images d'anim4 ; lecture seule des portions utiles de `story.ts`, `cast.ts`, `toon.ts`, `world.ts` et `kitchen.ts` pour préciser les correctifs locaux. La présence d'une cible ou d'un cordon dans le code n'est pas une validation à l'écran.

- Source : **540×960, H.264, 30 i/s, 1 952 frames, 65,0667 s de vidéo** ; voix AAC mono 48 kHz, durée audio 65,09 s ; fichier **15 547 921 octets**. Frames **f0 à f1951**, temps = frame / 30.
- Extraction effectuée pour cette revue : **toutes les 1 952 images natives** dans [frames30](review_v4/frames30/). Elle couvre à 30 i/s tous les moments corrigés, avec anticipation et récupération.
- **326 images à 5 i/s**, f0, f6…f1950, dans [frames5](review_v4/frames5/), sous forme de liens physiques vers les images natives. **22 planches**, une par plan narratif, dans [sheets5](review_v4/sheets5/), toutes ouvertes ; vignettes enregistrées à **270×480**.
- **49 planches consécutives à 30 i/s** dans [sheets30](review_v4/sheets30/), toutes ouvertes. Leur union couvre **f0–1951 sans trou**. Les petites vignettes servent à suivre les transitions et l'ordre des actions ; elles ne suffisent pas seules à valider un contact.
- Contrôles individuels en **540×960**, notamment f183, f195, f390–392, f600/f606/f612, f654–662, f726/f727/f733/f737/f750/f752/f756/f758–762, f1296/f1300, f1436/f1438/f1450, f1616/f1625/f1626/f1631/f1634/f1638/f1644/f1653/f1662, f1872/f1876/f1890/f1900–1902/f1904/f1908. Comparaisons directes avec anim3, notamment f606, f737, f1326, f1634, f1644 et f1876.
- **13 séquences de preuve à 270×480** et **14 comparaisons anim3/anim4 en résolution native** dans [defects](review_v4/defects/). Les comparaisons montrent le même numéro de frame dans les deux fichiers réellement livrés. Ce ne sont pas des images d'un correctif futur. Les frames « avant » proviennent de l'extraction conservée du round 2.
- Index : [sheet_index.json](review_v4/sheet_index.json), [evidence_index.json](review_v4/evidence_index.json), [shots.json](review_v4/shots.json), [probe.json](review_v4/probe.json), [source.sha256](review_v4/source.sha256).
- **Examen visuel séquentiel, pas de lecture audiovisuelle temps réel ni d'écoute indépendante revendiquée.** Les repères de mots proviennent de `words_index.txt`, pas d'une nouvelle validation de leurs attaques acoustiques.

**Mesures recalculées sur anim4 :** [alive](review_v4/alive.txt) **PASS** : mort **0,5 %**, quasi immobile **1,0 %**, plus longue immobilité **0,27 s**, aucune séquence quasi immobile ≥0,5 s. [Density](review_v4/density.txt) : fixe **0,5 % PASS**, mouvement faible **0,6 % PASS**, **26 looks PASS**, look dominant **16,9 % PASS** ; intervalle moyen entre changements détectés **2,4 s FAIL**, changement médian **25,5/1000 FAIL**. Le détecteur compte **27 segments**, pas les 22 plans narratifs. Ces seuils, prévus pour le final sous-titré, restent ici indicatifs : coupes internes, flashes et fondus influencent le compte. Aucun ajout de mouvement ou fusion de plans demandé pour obtenir artificiellement un PASS.

## 1. Verdict technique — amélioré, non validé

Le décodage atteint f1951. **Le retour du minuteur suit maintenant son bras**, au lieu de laisser le cadran suspendu. Le journal conserve sa tenue jusqu'à la coupe. Les profils des plans 7 et 16 donnent des appuis alternés et une reprise du pied ; le glissement frontal manifeste du round 2 est résolu à l'échelle de cette revue. Les contacts frigo et balai restent identifiables.

**Le saut vertical de tête à f726→727 est corrigé** : la tête reste dans la même zone haute, puis descend sur les frames suivantes. La transformation des jambes en pose assise est rapide, mais s'inscrit dans le saut/repli déjà prévu ; ce n'est plus la chute instantanée de tête dénoncée au round 2. Le pied gauche a maintenant sa propre levée puis sa descente vers le beurre.

Les défauts restants sont localisés :

- **#10** : la porte cache toujours la main au début de l'ouverture, notamment f654–659. Le bras devient visible quand la porte est déjà largement ouverte, vers f660–661 ; cela ne montre pas la prise qui la met en mouvement.
- **#14** : à f737 et f750, le bord du freezer passe encore devant la tempe/front gauche ; le bac médian coupe le bras et le flanc. Le décalage de caméra n'a pas dégagé ces superpositions.
- **#25** : un court trait a été ajouté, mais la prise et le dôme restent superposés. À f1436, on distingue surtout un segment pâle sur le compresseur, pas un trajet électrique continu. Le bleu et l'éclat ne le rendent pas plus lisible.
- **#27** : le cordon fiche→spare est enfin lisible à f1616. En revanche, la fiche passe directement de la main à sa position au sol entre **f1625 et f1626**, sans descente visible. La connexion est réparée, la libération reste abrupte.
- **#30** : le profil dégage davantage le visage, mais **les bras et mains restent derrière le caisson sur f1638–1647**. Le frigo commence à basculer avant qu'un appui soit lisible ; la main réapparaît ensuite vers f1650–1653. L'absence d'appui initial reste le principal blocage technique.

**Acquis à conserver :** suivi du coureur dans le cadre, main–fiche au débranchement, pas et contact main–balai, dépôt du balai, entrée assise sans saut vertical de tête, pied–beurre cadré, gros plan de fonte du plan 11, trajets des schémas, portefeuille tenu puis lâché, poussée couchée, comparaison extérieure et scotch visible. Aucun besoin démontré de reconstruire ces séquences entières.

## 2. Verdict lisibilité — histoire claire, trois articulations physiques encore fragiles

À taille téléphone et sans s'appuyer sur la voix, le fil reste compréhensible : chaleur → faux soulagement → deux frigos → installation et beurre → transfert de chaleur → dépense → rejet dehors. **L'installation et le geste du pied se lisent mieux ; la comparaison finale montre maintenant les deux appareils.** Le scotch se plie réellement au-dessus du bricolage, indépendamment du « ! ».

Les articulations encore faibles sont **la prise de porte**, **la liaison électrique**, et **le premier appui de poussée**. Dans ces moments, le résultat permet de reconstruire l'intention, mais la cause n'est pas entièrement visible. Le masque sur le personnage assis et la chute instantanée de la fiche ajoutent deux ruptures locales.

| Plan / temps source | Lecture muette à 270×480 |
|---|---|
| 1 · 0,00–2,97 | Hook accepté, conservé ; aucune nouvelle prescription sur #1/#2. |
| 2 · 2,97–6,53 | Soleil, canicule, journal-éventail, four : clair ; le papier ne continue plus seul après une main libérée. |
| 3 · 6,53–9,67 | Ouverture, coupe au large et petit saut : acquis ; #4 accepté. |
| 4 · 9,67–13,97 | Froid sur les pieds, lecture du « 10 », retrait commun puis joie : clair. |
| 5 · 13,97–17,80 | Temps qui passe, thermomètre haut, dépit : acquis. |
| 6 · 17,80–19,70 | Un appareil insuffisant, idée d'en prendre deux : acquis. |
| 7 · 19,70–21,40 | Déplacement et effort de profil, appuis alternés : amélioration validée ; boutons parasites #34. |
| 8 · 21,40–22,57 | Le deuxième frigo s'ouvre ; main encore masquée au départ, #10. |
| 9 · 22,57–25,93 | Deux freezers, saut/repli puis tassement, pied gauche vers le beurre : lisibles. Masque tête/bras résiduel #14. #11 accepté. |
| 10 · 25,93–27,47 | Moteur puis dormeur : acquis. |
| 11 · 27,47–29,77 | Réveil, semelle sur motte, fonte, gouttes, flaque et dégoût : acquis, sans régression du gros plan. |
| 12 · 29,77–32,23 | Froid devant, grille chaude derrière, réaction : acquis ; pas de traversée caméra revenue. |
| 13 · 32,23–35,67 | « NO COLD MADE HERE », puis départ visible de la chaleur : acquis. |
| 14 · 35,67–38,97 | Prélèvement, descente, pompe et sortie arrière : trajet continu conservé. |
| 15 · 38,97–42,73 | Chaleur de la pièce, entrée dans la machine et retour dans la même pièce : acquis. |
| 16 · 42,73–45,80 | Balayage de profil, main au manche, pas, transport des miettes et dépôt du balai : clairs ; boutons #34. |
| 17 · 45,80–50,03 | Moteur continu puis prise et chaleur : intention comprise, trajet électrique encore illisible, #25. |
| 18 · 50,03–53,33 | Billets du portefeuille, lâcher et dépit : acquis. |
| 19 · 53,33–56,67 | Cordon enfin suivi ; fiche téléportée au sol #27. Course gardée dans le cadre ; appui initial de poussée encore caché #30. Fermeture acceptée #29 conservée. |
| 20 · 56,67–57,83 | Dernière bande pressée : acquis ; pas de nouvelle série de poses demandée. |
| 21 · 57,83–59,80 | Chaleur qui sort, puis flèche vers dehors : acquis. |
| 22 · 59,80–65,07 | Fierté, comparaison des deux machines, extrémité du scotch qui se relève, salut : lisibles. |

### Tenues de plus de 0,5 s : ce que le spectateur regarde

**Aucun freeze ni séquence quasi immobile ≥0,5 s selon alive.** Relevé visuel des tenues de jeu/composition, avec bornes approximatives : une caméra lente ne remplace pas leur raison narrative.

| Temps / frames | Plans | Objet du regard et décision |
|---|---:|---|
| 1,13–2,87 / f34–86 | 1 | Dépit puis réaction du chat : choix accepté, conserver. |
| 3,47–4,60 / f104–138 | 2 | Soleil satisfait et chaleur : préparation du four, tenue justifiée. |
| 7,83–9,53 / f235–286 | 3 | Préparation, planté et plaisir : ponctuation du petit saut, conserver. |
| 10,27–11,27 / f308–338 | 4 | Nappe froide sur les pieds puis dissipation : information visible. |
| 12,17–13,10 / f365–393 | 4 | Lecture du « 10 », plaisir puis retrait : tenue utile, raccord amélioré. |
| 14,10–14,90 / f423–447 ; 15,60–16,20 / f468–486 | 5 | Horloge active puis attente avant le verdict thermique : préparation utile. |
| 23,30–23,83 / f699–715 | 9 | Deux ouvertures, froid et satisfaction : conserver, sans rouvrir #11. |
| 24,43–25,03 / f733–751 | 9 | Installation avant la levée du pied : tenue utile, mais masques #14. |
| 26,67–27,30 / f800–819 | 10 | Dormeur et z : conséquence nocturne justifiée. |
| 27,73–28,30 / f832–849 | 11 | Réveil et regard avant le détail de fonte : anticipation utile. |
| 32,43–33,70 / f973–1011 | 13 | Chaleur déjà présente avant le tampon ; le transfert arrive ensuite. Ne pas confondre attente et démonstration du transfert. |
| 45,93–47,80 / f1378–1434 | 17 | Compresseur continu, arcs et secousse NONSTOP : tenue motivée ; le raccord électrique suivant reste à dégager. |
| 57,97–59,73 / f1739–1792 | 21 | Chaleur sortante puis flèche : lecture utile. |
| 60,00–61,23 / f1800–1837 | 22 | Fierté et confettis : célébration motivée. |
| 62,40–63,27 / f1872–1898 | 22 | Comparaison désormais entière : tenir pour la lecture ; héros petit mais identifiable. |
| 64,40–65,03 / f1932–1951 | 22 | Salut et chaleur persistante : après-coup, scotch déjà plié visible. |

Les déplacements continus des plans 7/16, les flux des plans 14/15 et les gestes brefs ne sont pas des attentes vides. Aucun nouveau hold bloquant identifié ; les défauts restants ne justifient ni accélération générale ni nouvelle coupe.

## 3. Verdict proximité avec le style — convaincant, finitions physiques à terminer

**Look : cohérent.** Personnages plats, contours noirs, cuisine jaune/menthe, garage sombre, nuit bleue, matin chaud, schémas bleus et extérieur conservent la variété. Les profils diversifient le jeu sans modifier tout le décor. Petit défaut de continuité supplémentaire : les trois boutons du dessin de profil donnent ponctuellement une chemise au héros, alors que sa face porte un débardeur (#34, LOW).

**Dynamisme : suffisant pour poursuivre les corrections locales.** L'image n'a pas de longue immobilité détectée, les trajectoires graphiques restent continues, les mots forts gardent leurs accents. Le problème de poussée ne manque pas d'effort ni de particules : il manque la vue du contact avant le mouvement de l'objet.

**Comédie : mieux incarnée.** Journal, minuteur, pied gauche, portefeuille et coin de scotch matérialisent maintenant davantage les gags. La fin peut se lire comme un vrai comparatif puis une transformation du matériau. Les masques de porte et le lâcher instantané de la fiche restent contraires à l'ordre préparation → contact → conséquence.

Proximité évaluée selon les références écrites relues, **sans nouvelle comparaison directe aux vidéos privées** et sans score numérique global.

### Synchronisation observée des mots forts

Repères de `words_index.txt`, sans contrôle acoustique indépendant. Une présence d'effet ne valide pas un contact caché.

| Mot / frame | Image d'anim4 | Verdict |
|---|---|---|
| HEATED f7 ; FRIDGE f55 | Accents chaud/froid et témoin conservés. | Choix acceptés. |
| HOTTEST f100 ; OVEN f183 | Soleil accentué puis cadre du four ; journal maintenu. | #3 corrigé. |
| YANKS f205 ; PLANTS f249 ; POURS f308 | Ouverture, petit saut, froid sur les pieds. | Acquis conservés. |
| TEN f355 ; GLORIOUS f364 ; WORKS f396 | « 10 », tenue puis retrait f383–390, joie ensuite. | #7 corrigé. |
| UP f491 | Sommet du thermomètre dégagé de l'éclat. | Acquis conservé. |
| DRAGS f600 ; TOO f660 | Effort de profil ; deuxième porte ouverte. | #9 corrigé ; #10 reste masqué. |
| FREEZERS f690 ; CLIMBS f723 ; BUTTER f762 | Ouvertures, saut/repli et descente, gros plan du pied. | #12/#13 corrigés ; #14 résiduel. |
| MOTORS f782 ; MELTED f861 ; HOTTER f944 | Insert moteur, fonte en détail, grille chaude puis réaction. | Acquis conservés. |
| HEAT f1050 ; BACK f1150 ; IN f1263 | Tampon libérant le schéma, trajet via pompe, boucle dans la pièce. | Acquis conservés. |
| OTHER f1354 | Balai posé après le balayage, reste au sol. | Acquis conservé. |
| NONSTOP f1399 ; ELECTRICITY f1442 ; EXTRA f1472 | Secousse puis éclats sur prise/dôme et chaleur. | Accent présent ; liaison physique #25 insuffisante. |
| HEATERS f1570 | Billets, lâcher du portefeuille, teinte chaude et dépit. | Acquis conservé. |
| UNPLUGS f1609 ; SHOVES f1644 ; WINDOW f1685 | Débranchement avec cordon, puis bascule et fenêtre. | #27 amélioré ; appui SHOVES caché #30. |
| GAP f1721 ; OUTSIDE f1765 | Dernière bande pressée, chaleur puis flèche sortante. | Acquis conservés. |
| AIR CONDITIONER f1865–1868 ; UGLIEST f1902 | Comparatif entier après la révélation ; coin du scotch qui se relève vers f1901–1904. | #33 et #32 corrigés. |

## Contrôle de chacun des 13 défauts ouverts au round 2

Les liens numérotés ouvrent la comparaison anim3/anim4 ; les séquences montrent l'évolution courante. **« Non corrigé » décrit le résultat à l'écran, pas l'absence de travail dans le code.**

| # | Time (s) / frame | Shot | Verdict round 3 | Constat dans anim4 |
|---:|---|---:|---|---|
| [3](review_v4/defects/03_comparison.jpg) | 5,80–6,50 / f174–195 | 2 | **Corrigé** | Tenue du journal prolongée dans le gag du four jusqu'à la coupe f196 ; plus de libération visible de la main pendant que le papier continue. Le cadre du four masque une partie du bras, pas une nouvelle rupture constatée. [Séquence](review_v4/defects/03_sequence.jpg). |
| [7](review_v4/defects/07_comparison.jpg) | 12,77–13,13 / f383–394 | 4 | **Corrigé** | Le « 10 » recule et se réduit avec la main ; il atteint le bord droit à f390 puis quitte le cadre avant la joie. Le cadran ne reste plus suspendu au centre après retrait du bras. [Séquence](review_v4/defects/07_sequence.jpg). |
| [9](review_v4/defects/09_comparison.jpg) | 20,00–21,30 ; 42,93–45,03 / f600–639 ; f1288–1351 | 7,16 | **Corrigé** | Profils et alternance appui/reprise lisibles, notamment f600–612 et f1296–1306 ; le pied d'appui se déplace dans l'image avec le sol au lieu de rester fixe sous la carte translatée. Main au frigo et main au manche conservées. Pas de mesure subpixel d'ancrage revendiquée. [Séquence](review_v4/defects/09_sequence.jpg). |
| [10](review_v4/defects/10_comparison.jpg) | 21,77–22,07 / f653–662 | 8 | **Non corrigé** | La caméra a changé, mais main et poignée ne se lisent toujours pas ensemble au déclenchement. À f658, panneau devant le bras ; vers f660–661, bras visible seulement après l'ouverture. [Séquence](review_v4/defects/10_sequence.jpg). |
| [12](review_v4/defects/12_comparison.jpg) | 24,20–24,43 / f726–733 | 9 | **Corrigé** | Pas de chute instantanée de tête à f726→727 ; tête maintenue en haut puis descente sur f728–733. Repli des jambes rapide mais cohérent avec le saut prévu. [Séquence](review_v4/defects/12_sequence.jpg). |
| [13](review_v4/defects/13_comparison.jpg) | 25,07–25,57 / f752–767 | 9 | **Corrigé** | Pied gauche seul levé sur f752–758, descente f759–762, motte atteinte puis éclaboussures/réaction. Le gros plan arrive avant le contact et la brume ne masque plus la cible. La main pendante voisine ne supprime pas la lecture de la semelle bleue. [Séquence](review_v4/defects/13_sequence.jpg). |
| [14](review_v4/defects/14_comparison.jpg) | 24,57–25,27 / f737–758 | 9 | **Non corrigé** | À f737/f750/f752, freezer encore dans le front/tempe gauche ; bac médian devant l'avant-bras et le flanc, également visible dans le rapproché f756. Cadrage décalé, masque toujours présent. [Séquence](review_v4/defects/14_sequence.jpg). |
| [25](review_v4/defects/25_comparison.jpg) | 47,80–48,80 / f1434–1464 | 17 | **Partiellement corrigé** | Court segment ajouté sous la prise, perceptible en natif à f1436 ; presque tout le trajet reste sur ou derrière le dôme, sans départ/arrivée séparés au téléphone. Impulsion encore perçue comme des éclats superposés. [Séquence](review_v4/defects/25_sequence.jpg). |
| [27](review_v4/defects/27_comparison.jpg) | 53,60–54,20 / f1608–1626 | 19 | **Partiellement corrigé** | **Cordon réparé**, continu de la fiche tenue vers le bas du spare à f1616. Fiche conservée au sol ensuite. Mais fin de geste téléportée : fiche dans la main f1625, directement au sol f1626. Reste seulement à achever cette descente, pas à refaire le débranchement. [Séquence](review_v4/defects/27_sequence.jpg). |
| [28](review_v4/defects/28_comparison.jpg) | 54,27–54,57 / f1628–1637 | 19 | **Corrigé** | Le suivi conserve tête et torse dans le cadre pendant la course, notamment f1631. Le passage brièvement recouvert par la porte vers f1634 existe déjà dans anim3 ; je ne le recycle pas en nouvelle demande de fermeture/prise de poignée (#29 accepté). L'appui après arrivée est traité uniquement en #30. [Séquence](review_v4/defects/28_sequence.jpg). |
| [30](review_v4/defects/30_comparison.jpg) | 54,60–55,10 / f1638–1653 | 19 | **Partiellement corrigé** | Plus de visage visible qu'en anim3 à f1644, effort et silhouette améliorés. Mais mains/bras encore derrière le caisson f1638–1647 ; contact réapparu seulement pendant la bascule, vers f1650–1653. [Séquence](review_v4/defects/30_sequence.jpg). |
| [32](review_v4/defects/32_comparison.jpg) | 63,30–63,60 / f1899–1908 | 22 | **Corrigé** | Une bande est bien sur la face extérieure du carton ; son bout se relève vers f1901–1904, silhouette pliée maintenue ensuite. Lecture possible sans dépendre du « ! », notamment f1902/f1908. [Séquence](review_v4/defects/32_sequence.jpg). |
| [33](review_v4/defects/33_comparison.jpg) | 62,40–63,00 / f1872–1890 | 22 | **Corrigé** | À f1872/f1876/f1890, clim voisine entière à gauche et bord droit du frigo bricolé visible. Le héros reste identifiable. Le volet au bord du cadre ne coupe plus l'appareil lui-même ; pas de nouvel élargissement demandé. [Séquence](review_v4/defects/33_sequence.jpg). |

## Nouveaux défauts et effets secondaires des corrections

- **#34, nouveau sur les plans 7 et 16, LOW : boutons parasites sur le débardeur.** À f606 et f1326, le nouveau profil porte trois boutons et perd les détails d'encolure de la vue frontale. Ils disparaissent au retour frontal à f1352. Comparaison confirmée : [anim3/anim4 à f606](review_v4/defects/34_comparison.jpg). Le dessin de profil du plan 19 montrait déjà ces boutons au round 2 ; l'extension aux deux nouveaux profils est la régression observée ici. Ne pas abandonner les profils ni leurs pas pour ce détail : respecter simplement `vest` dans le dessin de profil. **Ne bloque pas à lui seul le verrouillage.**
- **#27, fin de geste déplacée :** l'absence de cordon est réparée, mais la nouvelle fiche au sol apparaît sans chute entre f1625/f1626. Même numéro, correctif limité au raccord tenue→sol.
- **#30, amélioration réelle mais incomplète :** le visage est mieux dégagé ; le critère à vérifier reste les mains avant rotation. Déplacer le pousseur « devant » en coordonnées ne suffit pas si le caisson reste devant les mains dans le MP4.
- **Pas d'autre nouveau défaut indépendant confirmé** dans la passe complète. Les doubles silhouettes des fondus, les raccourcis acceptés et le bref recouvrement de course déjà présent ne reçoivent pas de nouveaux numéros.

## Relevé des défauts restants — une ligne par défaut actif

Fichiers sous `~/remotion-shorts/src/videos/fridge/`. **Correctifs locaux proposés, non exécutés.** Les critères écran sont des objectifs de contrôle du prochain animatic ; aucune coordonnée proposée n'est présentée comme rendue ou garantie. Les points clos et les choix acceptés ne demandent aucune intervention.

| # | Time (s) / frame | Shot | Problem (what the viewer sees) | Severity | Fix (smallest specific change) | Status |
|---:|---|---:|---|---|---|---|
| [10](review_v4/defects/10_sequence.jpg) | 21,77–22,07 / f653–662 | 8 | La porte démarre alors que la main reste derrière le panneau ; le bras n'est découvert qu'après l'ouverture. | MEDIUM | `cast.ts` case8 / `story.ts` CAMS[8] : dégager localement **la carte du bras côté caméra**, en gardant `f2Handle()` et le même `hp8` pour la projection de main. Ajuster position du héros ou axe seulement jusqu'à voir extrémité de main **et** poignée sur plusieurs frames avant/au départ f656–658. Conserver timing, porte et réaction ; pas de nouveau geste complet. | open |
| [14](review_v4/defects/14_sequence.jpg) | 24,57–25,27 / f737–758 | 9 | Coin du freezer dans le front ; bac médian qui découpe l'avant-bras et le flanc, jusque dans le rapproché. | MEDIUM | `world.ts` / éléments de F1 : dégager **localement la porte supérieure** de la tempe pendant l'installation et masquer seulement le bac médian qui recouvre le bras sur ces regards. Conserver ouverture principale 2,05, bac inférieur et beurre ; ne pas déplacer de nouveau tout le cadrage pied–motte validé. Vérifier f737/f750/f756 et le raccord nuit. | open |
| [25](review_v4/defects/25_sequence.jpg) | 47,80–48,80 / f1434–1464 | 17 | La prise couvre presque toute la liaison au dôme ; le nouveau segment ressemble à un trait sur le moteur, pas à un cordon suivi. | MEDIUM | `cast.ts` case17 / CAMS[17] : séparer latéralement prise et compresseur dans ce regard, puis faire passer **le cordon existant sur un côté exposé**, avec l'impulsion sur ce même trajet. Critère à 270×480 avant l'éclat : trajet sombre continu ≥2 px d'épaisseur, départ et arrivée distincts ; ne pas compenser par un burst plus gros. | open |
| [27](review_v4/defects/27_sequence.jpg) | 54,17–54,20 / f1625→1626 | 19 | La fiche tenue saute directement au sol en une frame ; aucun lâcher/chute suivi. Le cordon et sa conservation au sol sont désormais acquis. | MEDIUM | `cast.ts` case19 : remplacer le changement direct `pl`→`lp` au départ par une courte descente de la même fiche vers `lp`, sur environ 5–7 frames pendant qu'il commence sa course ; faire suivre le cordon. Main libérée après le départ de la fiche ; garder tenue/débranchement et position finale au sol. | open |
| [30](review_v4/defects/30_sequence.jpg) | 54,60–55,10 / f1638–1653 | 19 | Le frigo bascule sans appui initial visible : les mains sont encore masquées par le caisson pendant la préparation. | HIGH | `cast.ts` case19 / CAMS[19] : dégager le segment épaule→mains→cible `C` **avant** le début de rotation, en rapprochant localement la carte du pousseur côté caméra ou en ajustant l'axe de ce seul regard. Critère : deux mains ou une prise sans ambiguïté lisibles sur au moins les quatre frames précédant la bascule. Garder course cadrée, pas, cible suivie pendant la rotation et poussée couchée ; ne pas refaire l'arrivée entière. | open |
| [34](review_v4/defects/34_comparison.jpg) | 19,70–21,40 ; 42,83–45,03 / f591–641 ; f1285–1351 | 7,16 | Trois boutons apparaissent sur le débardeur dans les nouveaux profils, puis disparaissent au retour de face f1352. | LOW | `toon.ts` `bodySide` : respecter le `vest` déjà porté par `HERO_O`, au minimum en excluant `o.vest` de la boucle des boutons (`!o.dress && !o.vest`). Réutiliser le détail d'encolure existant si nécessaire ; aucun changement d'animation ou de costume global. | open |

### Ordre minimal de correction

**#30 d'abord**, puis **#14 et #10** : montrer les contacts et dégager les masques en préservant le suivi, la descente assise et le pied validés. Terminer **#25** par une vraie séparation prise–cordon–moteur et **#27** par la seule descente tenue→sol. **#34** est une finition locale légère, sans besoin de refaire les poses.

Aucune nécessité démontrée de changer voix, texte, durée, hook, décors, schémas, bibliothèque ou rythme général. Les effets existants suffisent ; ils ne remplacent pas les contacts cachés.

## Ce qui n'a pas pu être vérifié

- **Pas d'écoute indépendante ni de lecture audiovisuelle temps réel.** Diction, confort du mouvement à vitesse normale, attaques sonores et précision acoustique des timestamps non validés. La revue des actions repose sur les frames consécutives ; une suite de planches n'est pas présentée comme un visionnage fluide.
- **Pas de master 1080×1920, de sous-titres brûlés ni de test auprès d'un spectateur découvrant le film sur téléphone.** Lecture analytique sur vignettes à 270×480 et contrôles natifs, pas un test utilisateur. Détails fins, compression de plateforme et futurs masques des sous-titres restent à vérifier.
- **Pas de comparaison directe aux vidéos privées du style.** Verdict fondé sur les références écrites.
- **Aucun correctif appliqué et aucun rendu Remotion lancé.** Les métriques et le décodage ne valident ni la causalité physique ni le mix à venir.

## Recommandation de verrouillage

**NON : ne pas verrouiller l'image pour passer au son et au rendu final.**

Le blocage principal est **#30 : l'appui qui déclenche la bascule reste invisible**. Achever aussi **#10 (main–poignée), #14 (masques tête/bras), #25 (trajet électrique lisible) et #27 (fiche tenue→sol sans téléportation)** avant le verrouillage. Le nouveau **#34 est LOW et non bloquant à lui seul**.

Après ces corrections, reprendre en priorité f653–662, f733–762, f1434–1464 et f1623–1653, puis confirmer que le comparatif et le scotch f1872–1908 restent acquis. Le risque restant est de faire porter par la voix et les futurs sons des actions dont le contact n'est toujours pas visible.
