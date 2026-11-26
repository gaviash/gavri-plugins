**Note globale : 5,5/10 pour cet animatic.** Les principaux défauts concernent l’entrée dans la glace, la visibilité des contacts et les deux révélations finales.

J’ai ouvert les **13 planches**, examiné des images du MP4 à plus grande taille et six passages à **30 images consécutives/s**. Les plans ci-dessous suivent l’ordre des **23 plans du rendu** : P21 = carte de Madère, P22 = réaction, P23 = Antarctique. Les calages avec la voix reposent sur `voice/words.json`. Aucun fichier modifié.

**1. La première seconde montre-t-elle clairement « un bateau qui entre volontairement dans la glace » ?**

**Non.** À 0:00, on voit une partie du bateau, beaucoup de gréement, un moulin tournant et une surface claire au premier plan. La glace devant l’étrave et la direction du déplacement ne se lisent pas ensemble.

- **0:00–0:01,7 — P1 — caméra :** cadrer dès la première image un trois-quarts montrant la silhouette du bateau, l’étrave et la limite eau/glace. Garder une portion d’eau derrière pour rendre la progression évidente.
- **0:00–0:03,3 — P1 — décor/effet :** rapprocher les premiers blocs de l’étrave. Le code explique l’absence de contact : avec `framX1`, le seuil des premiers blocs n’est atteint qu’à la fin du plan ; les fissures prévues plus loin ne peuvent pratiquement pas apparaître.
- **Correction minimale :** avancer les blocs pour obtenir **approche → contact → écartement avant 1 s**, puis conserver la montée de caméra sur « STUCK ».

Le caractère volontaire peut passer par le marin qui désigne la banquise et Nansen qui reste assuré. Il faut d’abord rendre leur destination visible.

**2. Chaque phrase a-t-elle son image au bon moment ?**

La correspondance générale existe, mais plusieurs mots décisifs arrivent avec une image absente, prématurée ou masquée.

| Temps | Plan | Décalage constaté | Correction minimale |
|---|---|---|---|
| 0:00–0:03,0 | P1 | « get STUCK… in the ice » accompagne un bateau longeant visuellement la glace ; aucun enfermement lisible. | **Décor/effet :** avancer le premier contact et montrer l’eau qui se referme autour de l’étrave. |
| 0:04,54–0:05,10 | P2 | Le nom de Nansen est prononcé pendant que le cadre reste dominé par le quai et le gréement. Le rapprochement arrive ensuite. | **Caméra :** avancer le mouvement pour qu’il soit identifiable dès « Fridtjof Nansen ». |
| 0:23,50–0:24,70 | P6 | « SEVENTY centimetres thick » : le nombre de la règle est hors champ. | **Caméra :** recentrer l’échantillon et la règle ensemble. |
| 0:25,02–0:27,18 | P7–P8 | La noix apparaît sur « Her belly? ROUND » ; la coque remplace la noix au moment de « half a walnut ». | **Caméra :** inverser les contenus des deux plans : coque sur « belly/ROUND », noix sur la comparaison. |
| 0:34,60–0:35,24 | P10 | « RISE » correspond à une montée réelle, mais la coque émergente est cachée derrière la glace. | **Caméra/décor :** dégager le dessous du bordé et conserver un repère fixe. |
| 0:42,40–0:42,80 | P11 | Les grandes flèches verticales et « UP! » apparaissent encore pendant le développement de « inward ». « upward » commence à 43,05 s. | **Dessin/effet :** retarder leur apparition vers 43,05 s. |
| 0:50,18–0:51,06 | P13 | « Thick enough to take the squeeze » : la poussée et son impact restent derrière les blocs du premier plan. | **Caméra/décor :** dégager le bloc actif et son contact avec le bordé. |
| 0:53,73–0:55,47 | P15 | Le moulin est montré sur « Powered by… », environ une seconde avant « WINDMILL ». Sa présence depuis l’ouverture a déjà révélé la réponse. | **Caméra/décor :** garder d’abord le pied du dispositif, puis découvrir le rotor sur le mot. |
| 0:56,80–0:57,21 | P16 | Sur « misses the Pole », l’icône du bateau recouvre presque le repère du pôle. | **Dessin :** éloigner légèrement la trajectoire réelle pour conserver un écart visible. |
| 1:05,43–1:07,82 | P21–P22 | La flèche révèle déjà le sud avant « SOUTH » à 66,94 s. La carte disparaît à 66,80 s, avant son drapeau et son indication de destination. | **Effet/caméra :** faire pivoter autour de 66,94 s ; garder la carte jusqu’à environ 67,4 s, puis montrer la réaction. |
| 1:11,42–1:12,06 | P23 | « FIRST » tombe sur des chiens et un traîneau minuscules dans une grande étendue blanche. Aucune image ne matérialise l’arrivée ou la victoire. | **Caméra/dessin :** conserver un sujet identifiable ; réutiliser l’insert de destination pour ponctuer « FIRST ». |

Le naufrage vers 15,2 s, l’éjection du savon vers 45,7 s et l’entrée dans la cabine vers 51,4 s correspondent à leurs phrases. Le savon conserve l’ordre préparation, contact, éjection.

**3. Quels plans sont illisibles sur téléphone ?**

| Temps | Plan | Problème | Correction minimale |
|---|---|---|---|
| 0:00–0:03,2 | P1 | Bateau coupé ; masse claire au premier plan ; rencontre étrave/glace invisible. | **Caméra :** trois-quarts plus ouvert, orienté vers le contact. |
| 0:03,3–0:05,1 | P2 | Nansen trop petit et noyé parmi mâts, cordages et passants flous. | **Caméra :** arriver plus tôt sur lui ; écarter le cordage devant son geste. |
| 0:18,2–0:20,8 | P5 | La citation est coupée aux deux extrémités. On lit un morceau de phrase agrandi. | **Caméra :** reculer et regarder davantage la feuille de dessus pour faire tenir la citation entière. |
| 0:20,9–0:22,5 | P6 | Coque dans une bande horizontale ; ouvriers minuscules ; ciel et sol occupent l’essentiel du cadre. | **Caméra :** rapprocher et prendre l’échafaudage en diagonale. |
| 0:23,5–0:24,9 | P6 | « 70 » hors champ ; échantillon coupé ; poteau au bord gauche. | **Caméra :** décaler la visée vers la règle et garder toute la tranche. |
| 0:31,0–0:35,6 | P10 | Partie émergente masquée ; équipage trop petit pour lire la découverte. | **Caméra/décor :** vue oblique au-dessus de la crête proche, avec une portion de coque dégagée. |
| 0:36,3–0:38,3 | P10 | Le « ? » domine un bloc ; la relation bloc/coque disparaît. | **Caméra/effet :** cadrer leur jonction et réduire le « ? ». |
| 0:40,4–0:43,6 | P11 | « WIDER ↑ » déborde à droite ; les flèches jaunes le recouvrent ensuite. | **Dessin :** déplacer le libellé dans la marge supérieure et lui réserver une zone. |
| 0:48,8–0:51,3 | P13 | Gros blocs devant le point de poussée ; visage supérieur également coupé par la chaloupe. | **Décor/caméra :** abaisser le bloc proche et décaler légèrement l’axe. |
| 0:54,0–0:55,7 | P15 | Une vergue traverse le rotor ; haubans et mât brouillent sa forme. | **Caméra :** petit déplacement latéral pour détacher le rotor sur le ciel. |
| 0:57,4–0:59,6 | P17 | Retour réduit à trois hommes sous une chaloupe. Les retrouvailles et la foule restent hors champ. | **Caméra/personnage :** tourner vers le bas de la passerelle et y rendre visibles quelques figurants existants. |
| 1:04,0–1:05,4 puis 1:06,8–1:08,2 | P20/P22 | Mât et cordages devant le groupe ; Amundsen finit coupé à gauche. | **Caméra :** déplacer l’axe de quelques degrés et recentrer le triangle des personnages. |
| 1:10,6–1:12,6 | P23 | Attelage minuscule, personnage principal disparu. | **Caméra :** réduire le recul et suivre un attelage à taille lisible. |

Le flou gêne surtout les silhouettes du quai en P2. Les pertes principales viennent du cadrage et des obstacles.

**4. Où le mouvement manque-t-il d’information ?**

Le contrôle `density_check.py`, exécuté en lecture seule, donne :

| Mesure | Résultat | Cible DENSITY |
|---|---:|---:|
| Images quasi immobiles | **11,4 %** | ≤ 1 % |
| Mouvement faible | **17,7 %** | ≤ 5 % |
| Changement médian | **10,2** | ≥ 28 |
| Looks colorés distincts | 24 | ≥ 17 |
| Part du look dominant | 15,1 % | ≤ 24 % |

Ces chiffres restent indicatifs : le contrôle est calibré sur des films finaux sous-titrés. Ses « 5 segments détectés » ne correspondent pas aux 23 plans réels.

Les creux visibles sont les suivants :

- **0:07,6–0:10,4 — P3 :** la carte et les grandes flèches restent presque identiques jusqu’à l’arrivée du bateau. **Dessin/effet :** faire apparaître progressivement le trajet et transférer l’attention au bateau sur « his plan ».
- **0:20,9–0:22,4 — P6 :** les petits marteaux n’apportent pas d’action lisible dans ce cadre large. **Caméra :** commencer plus près d’un ouvrier, puis révéler la coque.
- **0:31,0–0:33,5 — P10 :** attente sur une composition presque fixe. Le suspense a besoin d’un indice. **Personnage :** faire regarder un marin vers la pression, puis se pencher vers le bord avant la montée.
- **0:36,5–0:38,3 — P10 :** le zoom a terminé sa course ; le gros « ? » n’apporte plus rien. **Caméra :** terminer le mouvement sur le contact utile.
- **0:38,6–0:40,0 — P11 :** la coupe attend avant son premier changement explicatif. **Dessin :** tracer progressivement le profil dès l’installation de la coupe.
- **0:47,0–0:48,4 — P13 :** retour à une composition déjà connue. **Personnage :** une réaction de soulagement dirigée vers la coque donnerait une conséquence à l’expérience.
- **0:51,5–0:53,7 — P14 :** personnages assis et sourires fixes ; seuls les regards changent légèrement. **Personnage :** rendre le livre visible et faire lever la tête vers la lampe sur « electric light ».
- **0:59,8–1:02,7 — P18 :** Amundsen reste frontal pendant que le bateau glisse. **Personnage :** regard vers le départ, puis geste vers le nord avant l’insert.
- **1:08,4–1:10,1 — P23 :** bateau, caisses et petits personnages répètent la même information. **Caméra :** commencer plus près du chargement et suivre immédiatement son départ.

Les 23 plans offrent assez de coupes. Le travail utile porte sur les révélations et les actions à l’intérieur des plans.

**5. Erreurs, contacts et éléments historiques**

- **0:00–0:03,3 — P1 : contact pratiquement absent.** La progression du bateau et les seuils des blocs ne se rencontrent pas pendant le temps utile. **Décor/effet :** rapprocher les premiers blocs.
- **Vers 0:15,17 — P4 : écrasement très abrupt.** Le changement principal tient sur quatre images dans `world.ts`, puis l’étoile masque la déformation. **Effet :** étaler sur huit à dix images et réduire l’étoile pour garder le bordé visible.
- **0:27,5–0:38,4 — P9/P10 : lanternes à suspension peu crédible.** Les globes et leurs courts fils semblent isolés du gréement. **Décor :** prolonger les suspentes jusqu’à un support existant.
- **0:43,1–0:43,6 — P11 : contact scientifique rompu.** La coque monte tandis que les blocs restent écartés ; les flèches continuent à la suivre. **Dessin :** faire avancer la glace sous le profil pendant le soulèvement.
- **1:05,4–1:06,8 — P21 : destination jamais affichée.** Son apparition est déclenchée après la sortie du plan. **Effet :** avancer ce déclenchement et retarder la coupe.
- **1:10,6–1:12,6 — P23 : chiens et traîneaux sans attelage visible.** Ils se déplacent ensemble sans liaison physique. **Dessin :** ajouter les traits de traction, visibles surtout au départ.

**Erreur historique confirmée : le moulin tourne dès l’entrée dans la banquise et au départ de 1893.** Nansen indique que son montage commence le 6 octobre et que son premier essai concluant a lieu le 25 octobre. **P1/P2, décor :** masquer le moulin monté ; **P9/P10**, arrêter sa rotation si ces plans représentent la première pression du 9 octobre. Cela préserve aussi la révélation ultérieure. [Journal de Nansen](https://www.gutenberg.org/files/30197/30197-h/30197-h.htm)

Le modèle de 1893 est également réutilisé en 1910 malgré les transformations documentées du pont et des superstructures. **P18/P20/P22/P23, décor :** une variante simple des superstructures suffirait ; une reconstruction complète aurait moins d’effet que les corrections de lisibilité. [Musée du Fram](https://frammuseum.no/en/polar-history/vessels/the-polar-ship-fram/)

**6. Coupe et savon : explication juste et lisible ?**

**Principe juste ; démonstration visuelle incomplète.** Les flancs inclinés permettent à la pression de produire une composante ascendante. La résistance de la structure reste nécessaire pendant cette poussée. Ce principe correspond aux descriptions du musée et à l’analyse de Tuhkuri. [Musée du Fram](https://frammuseum.no/en/polar-history/vessels/the-polar-ship-fram/), [Tuhkuri, 2025](https://www.cambridge.org/core/journals/polar-record/article/why-did-endurance-sink/6CC2C2D56087035A94DEB50930B81980)

Trois corrections suffisent :

- **0:41,2–0:42,2 — P11 — dessin :** placer l’origine des forces au contact glace/coque. Les flèches blanches semblent actuellement arriver du bas extérieur.
- **0:42,1–0:43,6 — P11 — dessin/effet :** décomposer chaque force depuis un même point en horizontal gris et vertical jaune. Conserver le contact pendant la montée et dégager « WIDER ».
- **0:50,2–0:51,1 — P13 — caméra/décor :** montrer le bloc qui appuie et le bordé qui reste intact. Cette image doit prouver « thick enough ».

**0:43,7–0:46,8 — P12 :** le savon montre bien les mains qui se rapprochent, le contact puis l’éjection. L’analogie est lisible. Elle doit rester associée à la coupe : la forme et la direction des forces expliquent le soulèvement.

**7. Les dix corrections les plus utiles, classées**

| Rang | Temps / plan | Correction minimale | Type |
|---:|---|---|---|
| **1** | 0:00–0:03,3 — P1 | Montrer bateau, banquise et premier contact ensemble ; contact avant 1 s. | Caméra + décor |
| **2** | 0:33,5–0:35,6 — P10 | Dégager la coque émergente et garder un repère fixe de hauteur. | Caméra + décor |
| **3** | 1:05,4–1:08,2 — P21/P22 | Pivot sur « SOUTH », destination visible, puis réaction vers 67,4 s. | Effet + caméra |
| **4** | 1:10,6–1:12,6 — P23 | Garder un sujet lisible et ponctuer « FIRST » par l’insert de destination existant. | Caméra + dessin |
| **5** | 0:23,5–0:24,9 — P6 | Faire tenir « 70 cm » et la tranche entière ; orienter la mesure sur l’épaisseur. | Caméra + dessin |
| **6** | 0:50,2–0:51,1 — P13 | Montrer la poussée sur le bordé intact. | Caméra + décor |
| **7** | 0:41,2–0:43,6 — P11 | Ancrer forces et composantes au contact ; maintenir ce contact pendant la montée. | Dessin |
| **8** | 0:04,5–0:05,1 — P2 | Identifier Nansen pendant son nom et dégager son geste. | Caméra |
| **9** | 0:56,8–0:57,2 — P16 | Séparer clairement le trajet réel du repère du pôle. | Dessin |
| **10** | P1/P2 puis 0:54,8 — P15 | Masquer le moulin prématuré ; détacher son rotor sur « WINDMILL ». | Décor + caméra |

Non vérifié : écoute directe de la piste, lecture continue à vitesse réelle, chaque image des 72,6 s et futur export avec sous-titres.  
Risque restant : des pops très brefs peuvent échapper aux planches à 5 images/s hors des six passages examinés à 30 images/s.
