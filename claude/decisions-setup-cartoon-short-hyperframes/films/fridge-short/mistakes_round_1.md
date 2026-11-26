# Defects, round 1 — He Heated His Kitchen With an Open Fridge

Fichier revu : `~/remotion-shorts/out/fridge/anim2_voice.mp4`. Empreinte **SHA-256 `e6fc7f56944608dd7f16d758e77c8068f2ba86d4667408aca0cc5de96b752054`**. Empreinte calculée directement sur ce MP4 ; ce n'est pas une empreinte issue de film_manifest.py.

**Revue de l'animatic uniquement : corrections nécessaires avant verrouillage de l'image.** Aucun code, script de production, fichier de voix ou fichier vidéo modifié ; aucun rendu Remotion lancé. Les recommandations ci-dessous restent à appliquer et à vérifier.

Gravité du modèle : **HIGH** = histoire mal comprise ou bug visuel manifeste ; **MEDIUM** = temps faible, geste/contact peu clair ; **LOW** = finition. Traiter HIGH puis MEDIUM. Statut de tous les défauts : **open**.

## Preuves et méthode

Lecture initiale du skill demandé, DENSITY en entier, notamment Review / Action / Effects, puis STAGING, notamment Comedy and acting / Contacts. Examen des pixels avant lecture de l'ancienne revue : les constats ne sont pas déduits de ses explications. `PLAN.md`, `codex_plan.md`, l'historique `codex_review_code1.md` et les portions de code utiles ont été consultés ensuite pour proposer des correctifs locaux.

- Source : **540×960, 30 i/s, 1 952 images, 65,0667 s de vidéo**, piste voix AAC mono 48 kHz de 65,09 s. Indexation **f0 à f1951** ; temps = frame / 30. Le total et certains constats des anciennes revues ne décrivent donc pas exactement ce fichier.
- Extraction sans rendu : **toutes les images natives** dans `review_v2/frames30/`. **326 images à 5 i/s**, f0, f6…f1950, dans `review_v2/frames5/`, examinées sur les **22 planches** `sheets5/`, à **270×480 par vignette**.
- Première sélection : **1 429 images**, débuts de plans, mots accentués et totalité des plans à contacts 3, 9–12, 16, 19–20, sur **36 planches** `sheets30/`. Complément : **523 images** sur **14 planches** `sheets30_supplement/`. **Les 50 planches ont été ouvertes : leur union couvre les 1 952 images, sans trou.** Certaines planches de sélection sautent un intervalle ; lire les numéros de frames, pas la simple adjacency des vignettes.
- Images de contact et de cadrage ouvertes individuellement en **540×960**, notamment f15, f156, f202, f354, f491, f737, f760, f762, f861, f951, f1308, f1442, f1622, f1639, f1648, f1674, f1721, f1876. Les vignettes 30 i/s servent à suivre l'ordre ; elles ne suffisent pas seules à mesurer un contact.
- Les images clés « avant » sont dans `review_v2/defects/NN_before.jpg`. Aucun « après » fabriqué : aucune correction n'est autorisée dans cette mission. Le manifeste, l'index des preuves et les mesures sont dans `review_v2/`.
- Revue visuelle séquentielle, sans voix pour juger la causalité. Les synchronisations ci-dessous sont comparées à **words_index.txt**, pas à une écoute indépendante des attaques acoustiques du MP4. La lecture temps réel avec écoute n'a pas été vérifiée.

**Mesures recalculées sur ce fichier :** alive PASS, mort **0,4 %**, quasi immobile **1,3 %**, plus longue immobilité **0,27 s**, **aucune séquence quasi immobile ≥0,5 s**. Density : images fixes **0,3 % PASS**, mouvement faible **0,5 % PASS**, **24 looks PASS**, look dominant **16,9 % PASS** ; intervalle moyen des changements détectés **3,3 s FAIL** et changement médian **26,0/1000 FAIL**. Ces deux alertes sont indicatives sur cet animatic sans sous-titres : le détecteur ne compte pas les plans DEFS et mélange coupes, flashes et changements de cadrage. Les **22 plans narratifs** ne sont pas à fusionner automatiquement pour satisfaire cette métrique. Aucun défaut de jeu ci-dessous n'est justifié par ces seuls chiffres.

## 1. Verdict technique — non validé

Le décodage est complet. Les effets existent, le film ne présente pas de longue image figée, et les fondus de huit frames assurent généralement les changements de lieu et de lumière. Il n'y a pas à remplacer tous ces raccords.

Les problèmes visibles sont concentrés : **traversée du personnage par la caméra** au plan 3, passage plein cadre dans la matière au plan 12, **bascule debout→assis en une frame** au plan 9, pieds qui glissent pendant les translations, et interactions dont le résultat arrive sans contact lisible. Les bacs du frigo coupent encore le héros assis. La course du plan 19 est perdue pendant plusieurs frames et le commencement de la bascule masque les mains.

**Contacts déjà réussis à conserver :** au plan 19, la fiche dessinée monte maintenant au bout de la main ; la poussée couchée montre bien les deux mains au bord de l'appareil vers **f1665–1682**. Au plan 20, la main rejoint réellement la dernière bande vers **f1720–1721**, puis tient le contact. Les anciennes remarques « fiche loin de la main », « toutes les mains sous le frigo » ou « scotch toujours sur les stores » ne doivent pas être réappliquées à cette version. Le débranchement garde toutefois un câble et une seconde fiche fixes, et le début du levage reste illisible.

La coupe grille→réaction du plan 12 à **f951** montre maintenant le visage : c'est acquis. Elle interrompt cependant l'étoile de chaleur avant la fin de sa durée. Les doubles silhouettes pendant les fondus sont brèves et attendues ; elles ne constituent pas en elles-mêmes des téléportations.

## 2. Verdict lisibilité — fil global clair, lecture muette incomplète

Au téléphone, on identifie facilement le héros, sa chaleur, sa satisfaction temporaire et les deux frigos. Le soleil, le gag du four, le minuteur et la hausse du thermomètre sont reconnaissables. La sortie de chaleur à l'extérieur est claire.

En revanche, on ne peut pas expliquer **à chaque instant** ce qu'il fait et pourquoi : « il grimpe » devient un bond puis un changement de dessin ; « pied dans le beurre » et « le beurre fond » restent petits, pâles et partiellement masqués ; le balai semble autonome ; la fiche semble débranchée d'un autre câble ; le transfert thermique du schéma est moins précis que la narration. La voix fournit encore des liens que l'image devrait porter.

| Plan / temps source | Lecture muette au téléphone |
|---|---|
| 1 · 0,00–2,97 | Frigo ouvert, homme frappé par la chaleur, chat témoin. L'émotion se lit, mais à 0,5 s la porte/action et l'origine de la chaleur sont moins claires que le visage et les signes. |
| 2 · 2,97–6,53 | Soleil brûlant → homme qui a chaud → comparaison avec un four : clair. Le journal flotte à côté de sa main. |
| 3 · 6,53–9,67 | Ouverture comprise par la porte et l'effet froid ; prise de poignée masquée. La caméra traverse le héros avant de retrouver ses pieds. |
| 4 · 9,67–13,97 | Pieds au frais puis plaisir et « 10 » : clair. Le minuteur vient vers l'objectif sans main qui l'accompagne. |
| 5 · 13,97–17,80 | Temps qui passe, thermomètre plus haut, dépit : lisible. Le flash recouvre précisément l'arrivée de la colonne. |
| 6 · 17,80–19,70 | Un appareil ne suffit pas → idée d'en prendre deux : très clair grâce à 1→2 et au retournement. |
| 7 · 19,70–21,40 | Il déplace un vieux frigo : clair ; l'effort paraît glissé, sans pas. |
| 8 · 21,40–22,57 | Deuxième frigo ouvert : clair ; la main ne conduit pas visiblement la poignée. |
| 9 · 22,57–25,93 | Deux freezers puis homme dans le frigo : résultat clair. La montée et l'écrasement du beurre ne sont pas exécutés lisiblement. |
| 10 · 25,93–27,47 | Il dort dans le frigo, ambiance nocturne et z : clair. Les moteurs annoncés restent cachés. |
| 11 · 27,47–29,77 | Réveil puis dégoût : clair ; « le beurre a fondu » reste difficile à nommer sans la voix. |
| 12 · 29,77–32,23 | Avant froid / arrière chaud / réaction : intention claire après le passage trop proche dans la carte acteur. |
| 13 · 32,23–35,67 | Le tampon « pas de froid fabriqué » est lisible. Le déplacement de chaleur commence derrière ce tampon. |
| 14 · 35,67–38,97 | Des points vont de l'intérieur vers l'arrière : idée claire ; raccords de trajectoire brusques et signal lumineux en boucle peu hiérarchisé. |
| 15 · 38,97–42,73 | Tout reste dans la même cuisine : clair par le cadre et la flèche. Les points tournent surtout autour de l'appareil, sans démontrer leur entrée puis leur sortie. |
| 16 · 42,73–45,80 | Des miettes changent de côté : clair ; le héros ne tient pas le manche et le frigo passe devant son visage. |
| 17 · 45,80–50,03 | Machine qui vibre puis chauffe : clair ; la plaque rose ne suffit pas à faire identifier prise, câble et consommation électrique. |
| 18 · 50,03–53,33 | Deux appareils chers qui chauffent : clair ; portefeuille séparé de la main. |
| 19 · 53,33–56,67 | Il débranche, puis déplace le frigo vers la fenêtre : résultat compris. Le parcours et la prise initiale sont perdus ; la poussée finale est bien meilleure. |
| 20 · 56,67–57,83 | Dernière bande pressée sur le carton : lisible, contact réussi. Les cinq premières bandes déjà posées sont une ellipse acceptable pour ce plan de 35 frames. |
| 21 · 57,83–59,80 | La chaleur part dehors : clair, flèche et grille cohérentes. |
| 22 · 59,80–65,07 | Il est fier de son bricolage ; comparaison à une clim voisine perceptible, mais boîte voisine rognée et détail « ugliest » trop peu montré. |

### Tenues de plus de 0,5 s : ce que le spectateur regarde

**Aucune tenue de pixels ≥0,5 s selon alive.** Le relevé suivant concerne les **poses ou compositions tenues** : un personnage peut tenir son geste alors que la caméra, la sueur ou les points bougent. Ce ne sont pas toutes des erreurs. Bornes visuelles arrondies ; ne pas les utiliser comme des coupes automatiques. Les déplacements actifs, les changements de pose et les fondus ne sont pas comptés comme des attentes.

| Temps / frames approximatives | Plan | Objet du regard pendant la tenue | Décision |
|---|---:|---|---|
| 1,13–1,77 / f34–53 | 1 | Dépit du héros, frigo ouvert, chaleur derrière. | Utile, prépare le second accent. |
| 2,20–2,87 / f66–86 | 1 | Chat choqué avec « ! », homme toujours dépité. | Utile mais témoin trop petit ; #2. |
| 3,13–4,60 / f94–138 | 2 | Soleil aux lunettes, chaleur à travers la fenêtre, après le flare. | Compréhensible, mais 1,47 s presque sur le même gag ; avancer la descente serait un gain facultatif. |
| 5,13–5,87 / f154–176 | 2 | Visage accablé, sueur, éventail qui oscille. | Motivé ; réparer sa prise, #3. |
| 7,17–7,73 / f215–232 | 3 | Sourire et bras ouverts après l'ouverture. | Acceptable ; ce n'est pas encore le planté des pieds. |
| 8,67–9,53 / f260–286 | 3 | Bras levés, satisfaction et onde au sol déjà passée. | Lecture acquise ; ajouter seulement une récupération de bras, sans nouveau gag. |
| 10,20–11,27 / f306–338 | 4 | Semelles, flocons puis quelques glints ; très peu de nappe lisible au contact. | Faible après le premier accent, #6. |
| 12,17–12,97 / f365–389 | 4 | Bonheur, « 10 », sheen et étoiles. | Utile : lecture de la durée et faux succès. |
| 13,33–13,87 / f400–416 | 4 | Bras de victoire après WORKS, rémanence dorée. | Utile, courte ponctuation comique. |
| 14,10–14,90 / f423–447 | 5 | Aiguilles qui font passer une heure. | Utile et vraiment animé. |
| 15,60–16,20 / f468–486 | 5 | Sourire et doigt attendant devant le thermomètre encore bas. | Bonne anticipation du verdict. |
| 16,43–16,97 / f493–509 | 5 | Colonne haute, rémanence rouge. | Utile si l'arrivée n'est pas cachée, #8. |
| 18,23–18,90 / f547–567 | 6 | Le « 1 » et sa mine butée avant l'idée « 2 ». | Utile, raisonnement lisible. |
| 19,97–21,27 / f599–638 | 7 | Grimace, frigo qui avance, poussière, sueur ; même pose de traction. | Action motivée mais pieds fixes, #9. |
| 23,33–23,87 / f700–716 | 9 | Fin des flocons et sourire après l'ouverture des freezers. | Lecture de l'excès ; acceptable. |
| 24,57–25,30 / f737–759 | 9 | Homme assis et motte dans le bac, avant le splat. | Devrait préparer le pied ; attente aujourd'hui sans préparation, #13. |
| 26,07–27,30 / f782–819 | 10 | Sommeil, petit mouvement de tête, z et brume. | Tenue justifiée ; le dormeur n'a pas besoin d'un nouveau gag. Moteur hors champ, #16. |
| 27,83–28,50 / f835–855 | 11 | Réveil hébété, regard baissé ; minuscules gouttes jaunes. | Bonne attente si le beurre devient lisible ; #15. |
| 29,10–29,73 / f873–892 | 11 | Dégoût et bras relevé, beurre écrasé en bas. | Après-coup utile, actuellement trop petit, #15. |
| 29,80–30,40 / f894–912 | 12 | Son plaisir côté froid, puis changement de mine. | Utile pour comparer les deux côtés. |
| 31,00–31,67 / f930–950 | 12 | Grille réelle, chaleur et réaction au fond, puis accent HOTTER. | Révélation utile ; conserver la grille lisible. |
| 32,30–33,70 / f969–1011 | 13 | Coupe bleue et petits points qui ondulent à l'intérieur. | Identifiable mais longue attente avant la première négation ; le tampon apporte ensuite l'information. |
| 34,00–34,87 / f1020–1046 | 13 | Lecture du tampon, points derrière. | Utile pour le texte ; faire sortir le tampon ensuite, #19. |
| 35,80–38,83 / f1074–1165 | 14 | Même coupe, transport des points et glints du circuit, puis grille orange. | Tenue explicative motivée, pas un gel ; trajectoires à clarifier, #20. |
| 39,97–41,00 / f1199–1230 | 15 | Cuisine cadrée en pointillés, porte ouverte, points en orbite. | Information « même pièce » présente ; transfert réel peu démontré, #21. |
| 41,93–42,57 / f1258–1277 | 15 | Boucle jaune et « STILL IN HERE! », fin de l'effet IN. | Utile, résultat de l'explication. |
| 42,87–44,97 / f1286–1349 | 16 | Balai et miettes avancent ; homme garde la même grimace et glisse. | Action principale motivée, exécution faible ; #9, #22, #24. |
| 45,17–45,70 / f1355–1371 | 16 | Fierté et miettes au nouveau côté ; balai disparaît. | Après-coup utile, disparition à corriger, #23. |
| 45,93–47,80 / f1378–1434 | 17 | Dôme moteur, plaque rose, mêmes arcs de vibration. | Trop peu d'information neuve sur NONSTOP ; #25. |
| 48,00–48,80 / f1440–1464 | 17 | Impulsions bleues, éclat sur la plaque et le dôme. | Intention électrique, liaison absente, #25. |
| 50,60–51,57 / f1518–1547 | 18 | Les deux frigos, doigt, attente avant le portefeuille. | Lecture « deux » acquise ; un regard alterné suffit, pas de particules supplémentaires. |
| 52,63–53,20 / f1579–1596 | 18 | Mine défaite, sueur, portefeuille vide et teinte rouge. | Bonne conséquence comique ; réparer la prise, #26. |
| 57,97–58,50 / f1739–1755 | 21 | Grille et chaleur à l'extérieur avant la flèche. | Bonne preuve physique avant son abstraction. |
| 59,00–59,73 / f1770–1792 | 21 | Flèche de sortie, glints et ondulations. | Utile : on lit la nouvelle destination. |
| 60,00–61,23 / f1800–1837 | 22 | Torse fier, confettis et bricolage derrière. | Tenue de célébration motivée. |
| 62,40–63,30 / f1872–1899 | 22 | Comparaison des deux façades, héros petit, frigo fenêtre et clim voisine. | Utile mais comparaison mal cadrée, #31. |
| 64,40–65,03 / f1932–1951 | 22 | Salut final et chaleur qui continue de sortir. | Après-coup justifié ; l'objet laid doit rester identifiable, #32. |

Les plans **8 et 20** enchaînent leurs gestes sur environ une seconde ; aucune attente distincte >0,5 s à leur ajouter. Les brèves ponctuations de moins de 0,5 s ne sont pas classées comme des temps morts.

## 3. Verdict proximité avec le style — look proche, mise en jeu encore inégale

**Image vivante : oui.** Décor fourni, profondeur, traits noirs, palette jaune/menthe, objets 3D et lumière latérale reconnaissables. Les passages garage, nuit, aube, coupe bleue et extérieur renouvellent le regard. Les caméras ne restent pas fixes ; plusieurs vrais changements d'information sont réussis : sol→visage au plan 4, horloge→mesure au plan 5, avant→arrière au plan 12, cuisine→extérieur en fin de film.

**Mot fort→effet : largement présent.** Les 21 mots en capitales ont un accent graphique visible près de leur repère. Leur présence ne prouve pas que le mot est joué : BUTTER n'a pas son pied, HEAT démarre sous un tampon, ELECTRICITY n'a pas sa liaison électrique et UGLIEST n'a pas sa révélation matérielle. Les petits mots d'action du plan ont moins systématiquement leur événement : POURS, DRAGS, GRABS/BOX/COILS, CRUMBS, NONSTOP, SEALS. Tableau précis ci-dessous.

**Jeu : partiel.** Beaucoup de visages changent, mais les bras restent souvent dans une pose générique tandis qu'un objet animé accomplit l'action à leur place. Le journal, le minuteur, le portefeuille et surtout le balai en sont les exemples. Les pas ne suivent pas la translation. Le dormeur, la fierté et le dépit ont en revanche le droit de tenir leur pose : pas besoin de boucles d'idle.

**Lumière : convaincante pour le code chaud/froid.** Il y a des teintes de verdict, des glints et des sources locales. Le beurre trop pâle et la plaque électrique sans forme identifiable perdent leur rôle malgré ces traitements. Ajouter une lueur globale ne les rendra pas plus compréhensibles.

**Caméra : énergique, parfois au détriment du geste.** Les traversées au travers du héros et le panoramique qui laisse le champ vide sont des pertes de lisibilité, pas des révélations. Le hook montre deux cadrages principaux et la réaction du chat dans le même large ; il manque le vrai troisième regard sur le témoin prévu par le skill. La densité d'effets du hook, elle, est bien présente.

### Synchronisation observée des mots accentués

Départs graphiques approximatifs relevés dans les séquences consécutives, confrontés au code après inspection. « Conforme » signifie dans les 0–3 frames avant le repère ou sur lui ; une anticipation physique peut commencer plus tôt. Le pic d'un effet de croissance peut suivre son départ. Aucun verdict d'attaque acoustique à l'oreille n'est donné ici.

| Mot / frame index | Effet visible / départ | Verdict |
|---|---|---|
| HEATED f7 | Chaleur/étoile vers f4, flash f6, choc du visage f6–9. | Conforme, fort ; cadrage #1. |
| FRIDGE f55 | Flocons et liseré froid dès f53, étoile au frigo. | Conforme ; réaction du chat ensuite f61+, trop petite #2. |
| HOTTEST f100 | Flare soleil dès f97, vignette chaude. | Conforme. |
| OVEN f183 | Cadre du four dès f180. | Conforme ; comparaison immédiatement reconnaissable. |
| YANKS f205 | Porte, burst froid et sourire dès f203. | Conforme pour l'effet ; main masquée #4. |
| GLORIOUS f364 | Halo/étoiles et expression dès f361–362. | Conforme. |
| WORKS f398 | Éclat or dès f395, bras qui montent. | Conforme. |
| UP f491 | Liquide préparé dès f485, glint, burst f491. | Accent conforme ; le burst cache l'arrivée, #8. |
| TOO f660 | Bouffée dès f657–658, porte qui s'ouvre. | Conforme ; contact #10. |
| FREEZERS f690 | Deux accents f687 puis f691, ouvertures décalées. | Décalage de 4 f entre les deux volontaire et lisible ; mains non actives #11. |
| BUTTER f762 | Splat f760, visage f761, gouttes ensuite. | Graphique conforme ; geste causal absent #13. |
| MELTED f861 | Affaissement déjà amorcé f853, éclat f859, dégoût ensuite. | Conforme dans l'intention temporelle ; matière trop petite #15. |
| HOTTER f944 | Étoile f941, grille chaude, visage choqué au fond puis coupe f951. | Conforme ; traversée et rémanence #17–18. |
| HEAT f1050 | Éclat dès f1047, points se mettent en route. | Conforme mais masqué par le tampon #19. |
| BACK f1150 | Éclat sur le côté arrière dès f1147. | Conforme. |
| IN f1263 | Boucle préparée à f1233, verdict/éclat f1260. | Conforme pour l'accent ; chemin physique #21. |
| OTHER f1354 | Fin de translation/éclat f1352, réaction ensuite. | Conforme, balai et pas à corriger. |
| ELECTRICITY f1442 | Glint/impulsion dès f1438–1439, second éclat f1452. | Environ 1 f trop tôt pour le premier départ selon la règle stricte ; problème principal = trajet illisible #25, pas ce décalage minime. |
| HEATERS f1570 | Teinte des appareils et éclat f1568, dépit. | Conforme. |
| WINDOW f1685 | Installation/éclat vers f1681–1683, joie ensuite. | Arrivée repérée sur « the » f1683, 2 f avant WINDOW ; burst démarre environ 4 f avant le mot. Acceptable comme préparation, aucun décalage majeur. |
| OUTSIDE f1765 | Flèche en croissance dès f1756, accent or f1763. | Conforme ; la matière chaude est déjà visible avant la flèche. |

**Autres accents du plan :** PLANTS f249 a son petit saut/onde après le recadrage ; TEN f355 se lit ; HOUR f428 est bien porté par l'horloge ; NOT DOWN f509–516 retrouve le visage au bon moment ; ONE/ENOUGH f545/f570 donne 1→2 ; OLD f614 a poussière/glint ; MORNING f831 est servi par le changement de lumière ; COLD f1013 a son tampon ; EXPENSIVE f1556 a ses billets ; UNPLUGS f1609 a fiche/puff/extinction ; GAP f1721 a le contact final ; CONGRATULATIONS f1796 a les confettis ; REINVENTED f1842 l'ampoule ; AIR CONDITIONER f1865–1868 le recul comparatif. À renforcer : POURS f308 (pas de changement local net), DRAGS f600 (pas d'appui), MOTORS f782 (hors champ), GRABS/BOX/COILS (transport étalé, peu accroché aux mots), CRUMBS f1305 (tas déjà en mouvement), NONSTOP f1399 (mêmes arcs), SEALS f1707 (fin de geste seulement sur GAP), UGLIEST f1902 (signe et rapprochement, mais aucun détail laid qui change). Les défauts importants associés sont détaillés ci-dessous ; aucune demande de nouvel effet à chaque mot ordinaire.

## Relevé des défauts — une ligne par défaut

Fichiers de correction sous `~/remotion-shorts/src/videos/fridge/`. **Les valeurs proposées sont des points de départ non rendus.** Les frames de contact et les cibles écran sont des critères de vérification ; les coordonnées de caméra ou d'objet proposées ne sont pas garanties sans nouvel animatic. Réutiliser les poses, les effets et la projection main→objet du plan 19 avant d'introduire un nouveau système.

| # | Time (s) / frame | Shot | Problem (what the viewer sees) | Severity | Fix (smallest specific change) | Status |
|---:|---|---|---|---|---|---|
| [1](review_v2/defects/01_before.jpg) | 0,23–0,90 / f7–27 | 1 | À 0,5 s, une partie du visage sort à droite ; étoile, gouttes et signes dominent, la porte et la cause chaude se lisent mal ensemble. | MEDIUM | `story.ts`, CAMS[1] première branche : viser le milieu héros/poignée, augmenter fov `50→56` avant multiplicateur punch et décaler la visée vers le héros d'environ `+0,20 m` en x ; cible à 270×480 : visage entier avec marge ≥12 px et porte encore visible. Garder HEATED f7. | open |
| [2](review_v2/defects/02_before.jpg) | 2,03–2,87 / f61–86 | 1 | Le chat réagit, mais reste un petit témoin au-dessus du frigo ; pas de troisième image lisible de sa surprise. | MEDIUM | `story.ts`, CAMS[1] : employer le repère `w8+12` actuellement inutilisé pour un rapprochement de `8–10 f` sur le chat et le haut du frigo, f67–77 ; cible chat ≥80 px de haut à 270×480, contre environ 35–45 actuellement. Conserver son saut, puis lente poussée. | open |
| [3](review_v2/defects/03_before.jpg) | 5,07–6,50 / f152–195 | 2 | Le journal s'agite près de la joue tandis que la main noire est plus bas et loin à droite : éventail sans prise. | MEDIUM | `cast.ts` case 2 : fixer le coin inférieur du journal sur le bout de la main `offer`, ou réutiliser `prop:'hold'` pour lever la main ; faire pivoter le papier autour de ce point, `tilt:0` pendant la prise. Cible : écart main/coin ≤2 px à 270×480 sur f156, f168, f183. Garder l'oscillation existante. | open |
| [4](review_v2/defects/04_before.jpg) | 6,53–6,83 / f196–205 | 3 | Porte, bac et poignée sont au premier plan ; aucune prise main→poignée lisible avant que la porte parte et qu'il lève les bras. | MEDIUM | `story.ts` CAMS[3] : première position x `F1[0]-0,22→F1[0]`, z inchangé ; `cast.ts` case 3 : aligner la main sur la poignée réelle et tenir le contact f198–205 avant la libération. Réutiliser la projection locale du plan 19 ; conserver l'ouverture sur f205. | open |
| [5](review_v2/defects/05_before.jpg) | 7,77–8,17 / f233–245 | 3 | Le visage grossit jusqu'à être coupé, puis la silhouette revient brutalement : la caméra passe dans la carte du héros. | HIGH | `story.ts` CAMS[3] : remplacer seulement le trajet traversant f229–249 par une coupe interne à f229 vers la destination existante `[0.6,1.15,2.0]`, visée `[H.x,0.85,H.z]`, fov48, puis poussée lente. Le petit saut f241–249 reste visible corps entier. Coupe motivée par l'implantation des pieds. | open |
| [6](review_v2/defects/06_before.jpg) | 10,27–11,27 / f308–338 | 4 | Après les flocons, le spectateur regarde surtout deux longues jambes et des semelles immobiles ; « pours over his toes » n'apporte presque plus de changement lisible. | MEDIUM | `cast.ts` case 4 : déclencher sur f305–308 une nappe basse qui traverse réellement les pieds, amplitude de roulis local `0,08–0,12 m`, puis frisson des genoux retardé `4 f`. `story.ts` CAMS[4] : avancer la montée actuelle de `6 f` si le plateau reste vide. Garder la brume légère, pas plus de flocons génériques. | open |
| [7](review_v2/defects/07_before.jpg) | 11,57–13,10 / f347–393 | 4 | Le « 10 » est net mais vole devant le torse ; la main reste sur le côté. Il disparaît avant la victoire sans retrait. | MEDIUM | `cast.ts` case 4 : amener la main avec le minuteur pendant ses `9 f` d'approche ; lier les deux à la même trajectoire `hp→aim`, puis retrait sur `6 f` vers f387–393 au lieu de suppression instantanée. Réutiliser la cible main du plan 19 ; garder taille et position finale du « 10 ». | open |
| [8](review_v2/defects/08_before.jpg) | 16,27–16,60 / f488–498 | 5 | Le mercure monte, mais l'étoile blanche et le glint occupent son sommet au moment de lire le résultat. | MEDIUM | `cast.ts` case 5 : déplacer le centre du burst de x`0,18→0,36` et réduire taille `0,9→0,6` ; glint hors de la colonne. Garder la hausse f485–492 et le kick f491. Cible : sommet rouge non couvert à f491–495. | open |
| [9](review_v2/defects/09_before.jpg) | 19,70–21,40 ; 42,93–45,10 ; 55,10–56,10 / f591–641 ; f1288–1353 ; f1653–1683 | 7,16,19 | Le héros se déplace avec les mêmes pieds : traction et balayage glissés, puis jambes de poussée figées pendant le déplacement. | HIGH | `cast.ts` cases 7/16 : passer de `stand` aux pas existants, phase fondée sur le déplacement réel (`distance/0,8`, puis modulo1), sans remplacer la pose des bras ; supprimer le bob indépendant en u au plan16. `toon.ts` bodySide mode push : réutiliser le calcul des appuis march au lieu des deux chevilles constantes ; renseigner cette phase dans case19. Vérifier qu'un pied d'appui reste à ±2 px au sol pendant chaque appui. | open |
| [10](review_v2/defects/10_before.jpg) | 21,83–22,17 / f655–665 | 8 | Le deuxième frigo s'ouvre, le bras l'accompagne vaguement mais ne reste pas à sa poignée mobile. | MEDIUM | `cast.ts` case 8 : reprendre la poignée transformée de F2 comme cible de la main f653–663, `tilt:0` pendant la prise, libération ensuite ; garder les portes et le burst actuels. Cible contact ≤2 px à 270×480. | open |
| [11](review_v2/defects/11_before.jpg) | 22,83–23,27 / f685–698 | 9 | Les deux freezers claquent ouverts avec des effets tandis que ses bras ne les manient pas ; les portes semblent automatiques. | MEDIUM | `cast.ts` case 9 : placer une main sur chaque poignée dès f683–686, accompagner les deux ouvertures décalées de `4 f`, puis relâcher f695–700. Réutiliser les cibles de poignées ; pas de nouveau burst. | open |
| [12](review_v2/defects/12_before.jpg) | 24,53–24,60 / f736–738 | 9 | Entre f736 et f737, le corps debout haut devient soudain un corps assis beaucoup plus bas ; les jambes se replient sans transition. | HIGH | `cast.ts` case 9 + `toon.ts` branche sit : remplacer le booléen de pose instantané à `cl+14` par un mélange du dessin debout→assis sur `8 f`, f733–741 ; garder un pied en appui et compenser l'ancrage vertical pendant le mélange. Ne pas fondre deux personnages : interpoler les points du même dessin. | open |
| [13](review_v2/defects/13_before.jpg) | 24,83–25,77 / f745–773 | 9 | Le pied bleu reste au-dessus/à côté de la motte ; splat et surprise arrivent sans pied qui descend. Le bac intercepte une partie du contact. | HIGH | `cast.ts` case 9 + `toon.ts` pieds assis : anticipation pied f752–757, descente f758–762, semelle sur le dessus réel du beurre f762–766 ; déclencher le splat au contact, réaction f764+. Utiliser la position monde de la motte de `kitchen.ts`, plutôt que `bp` fixe. Petit cadrage latéral sur pied+beurre f752–770 ; cible contact ≤2 px à 270×480. | open |
| [14](review_v2/defects/14_before.jpg) | 24,57–29,77 / f737–892 | 9–11 | Les bacs traversent le torse et mordent la joue du personnage assis ; le frigo paraît passer dans sa silhouette, particulièrement la nuit. | MEDIUM | `world.ts` pendant bases9–11 et phase assise : ouvrir la porte principale d'environ `1,8→2,05 rad`, ou masquer uniquement le bac qui passe devant le visage si cette rotation ne dégage pas la joue. Garder la motte et son bac visibles pour le gag. Vérifier f737/f800/f861. | open |
| [15](review_v2/defects/15_before.jpg) | 27,47–29,73 / f824–892 | 11 | La fonte se réduit à une petite tache jaune et quelques gouttes sous un grand visage ; le spectateur voit le dégoût, pas clairement la motte devenir flaque. | HIGH | `story.ts` CAMS[11] : insérer un rapproché sur le bac autour de f849–873 ; beurre+semelle ≥60 px de large à 270×480, puis retour au visage. `cast.ts` case11 : faire aboutir les gouttes à la flaque existante, halo blanc réduit de moitié ; préserver la couleur jaune. `world.ts` : garder le dessus de la motte au même niveau pendant l'écrasement. | open |
| [16](review_v2/defects/16_before.jpg) | 26,07–27,30 / f782–819 | 10 | « Motors hum all night » montre uniquement le dormeur et les z ; les arcs de moteur sont derrière l'appareil, donc leur cause reste invisible. | MEDIUM | `story.ts` CAMS[10] : bref départ ou révélation de `12–16 f` sur le dôme qui vibre à f780–795, puis retour au dormeur ; réutiliser le cadrage arrière de CAMS[17], sans nouveau décor. Conserver ensuite la tenue de sommeil et les z. | open |
| [17](review_v2/defects/17_before.jpg) | 30,70–30,97 / f921–929 | 12 | La caméra passe dans le héros/caisson : visage géant coupé puis matière beige presque plein écran avant de découvrir la grille. | HIGH | `story.ts` CAMS[12] : remplacer le seul passage intérieur par une coupe de révélation à f928 vers sa destination arrière existante `[-0.6,1.5,-4.4]`, visée `[-0.95,1.1,-1.9]`, fov50 ; garder la coupe réaction f951. Éviter une trajectoire à travers la carte. | open |
| [18](review_v2/defects/18_before.jpg) | 31,67–31,73 / f950–952 | 12 | L'étoile de chaleur est encore grande sur la grille à f950 puis est abandonnée d'une frame à l'autre au retour visage. | LOW | `cast.ts` case12 : faire décroître son alpha sur f947–950 et terminer à f951, au lieu de sa durée `14 f` qui continue derrière la coupe. Garder la rémanence de teinte du visage et le raccord f951. | open |
| [19](review_v2/defects/19_before.jpg) | 34,90–35,53 / f1047–1066 | 13 | Sur HEAT, le burst éclaire surtout « NO COLD MADE HERE » ; le déplacement des points commence derrière ce panneau encore opaque. | MEDIUM | `fridgefx.ts` mode13 : alpha du tampon `1→0` sur f1038–1046, puis le laisser disparu pour HEAT f1050 ; déplacer le burst `cast.ts` sur la plaque intérieure, pas au centre de l'ancien tampon. Conserver le tampon f1013–1037 pour sa lecture. | open |
| [20](review_v2/defects/20_before.jpg) | 36,27–38,43 / f1088–1153 | 14 | Les points quittent leur trajectoire intérieure par petits sauts pour rejoindre la grille ; on perd le même élément en route. | MEDIUM | `fridgefx.ts` mode14 : raccorder les extrémités des branches `ph<0,3`, `ph<0,8` et sortie ; à ph0,3 partir du dernier `[300+i*20,330]` au lieu de sauter à `[480,330]`, à ph0,8 repartir du dernier point de la courbe. Garder les départs échelonnés et la durée actuelle. | open |
| [21](review_v2/defects/21_before.jpg) | 39,20–42,53 / f1176–1276 | 15 | Les points orange tournent autour de l'extérieur du dessin ; ils n'entrent pas visiblement dans le frigo avant d'en ressortir. La boucle explique « même pièce », pas le transfert par la machine. | HIGH | `fridgefx.ts` mode15 : remplacer seulement l'ellipse des 8 points par le trajet pièce→plaque intérieure→grille→pièce en reprenant les points de contrôle du mode14 corrigé ; entrée lisible sur KITCHEN f1220, rejet sur f1238–1263. Garder cadre cuisine et flèche jaune finale. Pas de nouvel insert. | open |
| [22](review_v2/defects/22_before.jpg) | 42,87–45,23 / f1286–1357 | 16 | La main touche parfois le milieu/bas du balai ou reste à côté ; le haut du manche est nettement au-delà. Le balai paraît se déplacer seul. | MEDIUM | `cast.ts` case16 : réutiliser la projection de cible main du plan19, avec une cible située à `80 %` de la longueur du manche existant (rotation `-0,55`, dimensions `0,36×0,9`) ; garder `tilt:0`, même px pour main/manche, décalage ≤2 px à 270×480 tout le parcours. Ne pas chercher à corriger seulement par `gripY:1,6`. | open |
| [23](review_v2/defects/23_before.jpg) | 45,23–45,30 / f1357–1359 | 16 | Le balai disparaît après la fin du balayage, sans être posé ni sorti du cadre ; les miettes restent. | MEDIUM | `cast.ts` case16 : remplacer la condition de suppression `u<s1+6` par une pose au sol sur `6 f` f1354–1360, puis garder le balai visible jusqu'au fondu f1370+. Récupération de la main après le dépôt, puis hips. | open |
| [24](review_v2/defects/24_before.jpg) | 43,13–43,83 / f1294–1315 | 16 | La façade et les poignées du frigo se dessinent devant des morceaux du visage et du torse du héros pendant son passage. | HIGH | `cast.ts` case16 : avancer le couloir complet héros/balai/miettes de `+0,55 m` en z (`z:-0,95→-0,40`), même décalage pour le suivi CAMS[16] dans `story.ts`. Garder le héros devant le volume du frigo au lieu de désactiver globalement le depth test. Vérifier f1298/f1308/f1314. | open |
| [25](review_v2/defects/25_before.jpg) | 45,93–48,77 / f1378–1463 | 17 | Pendant presque deux secondes, mêmes arcs sur un dôme ; ELECTRICITY éclaire une plaque rose sans prise ni câble lisibles. On ne voit pas d'où vient l'énergie. | MEDIUM | `story.ts` CAMS[17] : recadrer prise→câble→dôme sur f1428–1458. `cast.ts` case17 : placer départ `sk` et impulsions du côté visible de la plaque, réutiliser la prise et le cordon existants du frigo ; départ f1439, arrivée f1452. Cible à 270×480 : prise ≥18 px, trait câble ≥2 px. Renforcer une seule secousse sur NONSTOP f1399, pas une seconde boucle. | open |
| [26](review_v2/defects/26_before.jpg) | 51,57–53,23 / f1547–1597 | 18 | Le portefeuille apparaît près du haut du torse tandis que la main noire est plus bas : billets issus d'un portefeuille flottant. | MEDIUM | `cast.ts` case18 : poser la main sur le bord du portefeuille via la même cible projetée que case19 ; garder portefeuille `0,22×0,17`, `tilt:0` pendant sa tenue et billets actuels. Retrait main+portefeuille ensemble sur les `6 f` du fondu de sortie. | open |
| [27](review_v2/defects/27_before.jpg) | 53,60–54,10 / f1608–1623 | 19 | La fiche tenue se débranche bien à la main, mais une autre fiche et son câble restent fixes sur le flanc du spare : la petite fiche blanche paraît sans câble. | MEDIUM | `world.ts` base19 et `cast.ts` case19 : utiliser une seule fiche ; masquer la fiche 3D fixe dès f1608 et faire suivre au bout du cordon la position `pl` déjà calculée, départ compresseur conservé. Affecter explicitement visibilité/position à chaque frame pour les fondus. Garder le contact main actuel. | open |
| [28](review_v2/defects/28_before.jpg) | 54,20–54,57 / f1626–1637 | 19 | Le héros sort à gauche ; plusieurs frames montrent surtout évier, mur et sol, puis il réapparaît à l'autre frigo. Sa course et sa destination ne se suivent pas. | HIGH | `story.ts` CAMS[19] : pendant la course f1626–1638, viser le milieu héros/destination et élargir temporairement `fov54→64`, puis revenir à54 sur `8 f` avant la poussée stable ; conserver les deux appareils dans le champ jusqu'à la prise. Ne pas finir le panoramique avant le corps. | open |
| [29](review_v2/defects/29_before.jpg) | 54,57–54,83 / f1637–1645 | 19 | La porte du premier frigo claque alors que la tête et le caisson masquent la main ; on distingue le résultat sans geste de fermeture. | MEDIUM | `cast.ts` case19 : utiliser l'approche f1637–1642 pour une main sur la poignée, libérée après fermeture à f1642 ; `world.ts` garder `sv-7,5` (fermeture actuellement bien située après l'arrivée). Ajuster le côté caméra pour dégager ce contact, sans avancer encore la fermeture. | open |
| [30](review_v2/defects/30_before.jpg) | 54,80–55,10 / f1644–1653 | 19 | Au début de la bascule, le frigo passe devant la tête ; les mains disparaissent et l'appareil se lève comme seul. La poussée couchée ultérieure fonctionne. | HIGH | `cast.ts` case19 : dégager le héros de `0,25 m` vers la gauche pendant lift seulement et recalculer la même cible `C` ; `story.ts` CAMS[19] : visée à gauche de `0,20 m` pendant ces `10 f`. Ajouter `4 f` d'appui visible avant rotation, en conservant l'arrivée f1683 ; ne pas refaire la projection main finale déjà réussie. | open |
| [31](review_v2/defects/31_before.jpg) | 62,23–63,30 / f1867–1899 | 22 | La clim du voisin est rognée sur le bord gauche tandis que beaucoup de pelouse occupe le bas. Le comparatif est perceptible mais incomplet. | MEDIUM | `story.ts` CAMS[22] deuxième cadrage : déplacer visée et position ensemble d'environ `+0,35 m` en x (dans cette vue extérieure, vers la gauche écran), remonter la visée de `0,15 m` ; garder fov58 et vérifier boîte voisine entièrement visible avec marge≥8 px à 270×480. Ne pas reculer davantage. | open |
| [32](review_v2/defects/32_before.jpg) | 63,33–65,03 / f1900–1951 | 22 | UGLIEST obtient un « ! » et un rapprochement ; le carton/scotch ne change pas, aucun détail de bricolage ne porte le gag. | MEDIUM | `world.ts` base22 : sur f1899–1905 incliner un seul coin/bande de scotch de `0→0,15 rad`, puis récupération amortie `10 f` ; `story.ts` CAMS[22] dernier regard cadré sur ce coin avec héros encore lisible. Garder le salut final et le rejet chaud. Aucun nouveau décor, aucune nouvelle réplique. | open |

### Ordre minimal de correction

**D'abord la lecture physique :** #5, #12–13, #15, #17, #21, #24, #28, #30 ; traiter #9 dans les trois déplacements. Puis les prises d'objets et la transmission de l'énergie. Enfin hook/témoin et finition de la chute. Conserver les plans, la voix, les décors, les effets qui fonctionnent et les contacts réussis. Aucun besoin démontré d'une nouvelle bibliothèque, d'un nouveau lieu ou de nouvelles particules globales.

**Réconciliation avec l'ancienne revue :** ses propositions de prise fiche, poussée couchée et dernier scotch ont effectivement amélioré l'image ; ne pas les annuler. L'ancienne validation sur fixes du plan3 ne détectait pas sa traversée caméra, et celle du plan16 ne suffit pas face aux poignées qui coupent maintenant le personnage pendant le mouvement. Le nombre de lignes de défaut ne mesure pas la quantité de code à écrire : plusieurs concernent le même cadrage ou la même cible de contact.

## Ce qui n'a pas pu être vérifié

- **Pas d'écoute indépendante ni de lecture audiovisuelle temps réel** : synchronisation évaluée contre l'index de mots fourni. Ni diction, ni précision acoustique des timestamps, ni balance sonore validées. L'absence actuelle de SFX, musique et sous-titres est prévue et n'est pas classée comme défaut.
- **Pas de master 1080×1920 ni d'export sous-titré** : finesse, aliasing, flou exact à pleine résolution, marges d'interface d'une plateforme et futurs masques de sous-titres restent à revoir. Le test téléphone est une image réduite à 270×480, pas un essai avec un spectateur indépendant sur un appareil réel.
- **Pas de comparaison directe avec les vidéos privées de référence** : proximité jugée selon les règles du skill lu, sans prétendre à un score mesuré contre leur mouvement.
- **Aucun correctif rendu ou testé** : toutes les valeurs de réglage ci-dessus sont proposées ; après application, contrôler les mêmes séquences avant/après, surtout les effets secondaires des déplacements de caméra et du couloir de balayage. Aucun « après » ni validation imaginaire.
- L'extraction et les métriques ne garantissent pas à elles seules une bonne animation. La revue examine les images consécutives, mais ne remplace pas le dernier visionnage temps réel avec la voix et, plus tard, le mix final.
