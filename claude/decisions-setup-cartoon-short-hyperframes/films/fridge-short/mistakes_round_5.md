# Defects, round 5 — He Heated His Kitchen With an Open Fridge

Fichier revu : `~/remotion-shorts/out/fridge/anim6_voice.mp4`. **SHA-256 `16e92d793cf060a5b9a02502ce622e42f1d4a3eaabb99d2c1a94bf98df1bf7b8`**.

**Image encore non verrouillable : 2 corrigés (#10, #35), 3 partiellement corrigés (#25, #30, #36), aucun non corrigé. Restent 1 HIGH et 2 MEDIUM.** Aucun nouveau défaut indépendant confirmé. Choix acceptés #1, #2, #4, #11 et #29 fermés ; absence de sons/sous-titres prévue.

**Écritures limitées à `review_v6/` et au présent rapport. Aucun code, voix, script de production ou vidéo modifié ; aucun rendu Remotion lancé.**

## Preuves et méthode

Skill et sections demandées relus, ainsi que le round 4. Lecture seule ciblée de `cast.ts`, `story.ts` et `toon.ts` pour préciser les causes.

- Source : **540×960, 30 i/s, 1 952 images, f0–f1951**, durée vidéo 65,067 s ; décodage complet sans erreur.
- Extraction personnelle : **148 images consécutives** couvrant f640–670, f1420–1470 et f1625–1690 dans [frames30](review_v6/frames30/) ; **37 images à 5 i/s**, f1735, f1741…f1951, dans [exterior5](review_v6/exterior5/).
- Passe générale : **327 images**, f0, f6…f1950, plus f1951, dans [frames5](review_v6/frames5/). **33 planches examinées** : 22 par plan à 5 i/s, 2 extérieures et 9 consécutives à 30 i/s. [Index](review_v6/sheet_index.json).
- Contacts contrôlés aussi en natif et en scènes complètes à **270×480** ; cinq comparaisons anim5/anim6 à frame identique dans [defects](review_v6/defects/). Les agrandissements servent au diagnostic, pas à valider la lisibilité téléphone.

## 1. Verdict technique

**#10 corrigé ; #30 toujours bloquant.** Les bras sont abaissés, mais les mains sont tronquées. Le recalcul des formules de projection donne une cible **x≈616–619 à f1642–1646**, hors du canevas de largeur 600. [Calcul documenté](review_v6/contact_projection.json), [détail](review_v6/defects/30_crop.jpg). **#25 :** cadrage amélioré, cordon encore disjoint.

## 2. Verdict lisibilité

Récit, réactions et schémas conservés à taille téléphone. Prise main–poignée désormais lisible ; appui de poussée et trajet prise→sol→compresseur encore incomplets.

## 3. Verdict proximité de la référence — lumière et décor

**#35 validé :** herbe moins lumineuse et toit assagi, hiérarchie suffisante. À f1876, mêmes régions qu'au round 4 : Y′ médian herbe **0,632→0,555**, saturation toit **0,890→0,812** ([mesures sRGB](review_v6/colour_samples.json), pas des seuils esthétiques). **#36 :** emprise réduite, mais disques encore pleins plutôt que feuillage fin. Conserver façades, soleil et halo chaud. Comparaison aux références écrites uniquement.

## Contrôle de chacun des 5 défauts ouverts au round 4

| # | Time (s) / frame | Shot | Verdict round 5 | Constat dans anim6 |
|---:|---|---:|---|---|
| [10](review_v6/defects/10_comparison.jpg) | 21,80–22,00 / f654–660 | 8 | **Corrigé** | Main sombre hors du torse et sur la poignée f654–657, avant départ de porte ; suivi puis joie conservés. |
| [25](review_v6/defects/25_comparison.jpg) | 47,80–48,80 / f1434–1464 | 17 | **Partiellement corrigé** | Cadrage et épaisseur améliorés ; descente dépassant le sol et tronçons disjoints f1436, trajet lumineux sans support continu f1448–1460. |
| [30](review_v6/defects/30_comparison.jpg) | 54,73–55,00 / f1642–1650 | 19 | **Partiellement corrigé** | Bras abaissés et dégagés de la tête ; mains tronquées f1642–1646. Le critère de quatre frames d'appui indiscutable avant rotation reste manqué. |
| [35](review_v6/defects/35_comparison.jpg) | 58,40 ; 62,53 ; 63,60 / f1752, f1876, f1908 | 21,22 | **Corrigé** | Herbe et toit assagis sans perdre le soleil ; le décor concurrence moins le comparatif. |
| [36](review_v6/defects/36_comparison.jpg) | 62,53–65,03 / f1876–1951 | 22 | **Partiellement corrigé** | Masse réduite et déplacée ; lobes encore pleins, ronds et très réguliers f1876/f1908/f1951. |

## Nouveaux défauts et effets secondaires des corrections

**Aucun nouveau numéro.** Les mains tronquées relèvent de #30 ; les morceaux de cordon et son dépassement sous le sol relèvent de #25. La passe à 5 i/s ne confirme aucune autre régression indépendante : #14 conservé f738/f750/f756 et nuit/réveil ; #27 conservé sur la séquence f1625–1632 ; #34 conservé f606/f1326/f1644. Comparatif et coin de scotch préservés f1872–1908.

## Relevé des défauts restants — une ligne par défaut actif

Retouches proposées seulement ; fichiers sous `~/remotion-shorts/src/videos/fridge/`.

| # | Time (s) / frame | Shot | Problem (what the viewer sees) | Severity | Fix (smallest specific change) | Status |
|---:|---|---:|---|---|---|---|
| [30](review_v6/defects/30_phone.jpg) | 54,73–54,87 / f1642–1646 | 19 | Avant-bras visibles, points de main coupés avant la bascule. | HIGH | `cast.ts` case19 : conserver C abaissé ; rapprocher localement le héros de C en projection pour garder les deux mains entièrement dans les 600 unités de la carte, avec marge. Valider f1642–1646 puis le suivi pendant rotation, sans toucher aux autres profils. | open |
| [25](review_v6/defects/25_phone.jpg) | 47,80–48,80 / f1434–1464 | 17 | Fil en morceaux ; impulsion sans liaison continue jusqu'au moteur. | MEDIUM | Case17 : conserver caméra et épaisseur ; rendre les deux tronçons réellement jointifs en projection et au-dessus du sol. Le tronçon posé au sol doit suivre ce plan, pas une carte verticale qui le traverse. Faire suivre l'impulsion au même trajet visible. | open |
| [36](review_v6/defects/36_comparison.jpg) | 62,53–65,03 / f1876–1951 | 22 | Ombre plus petite, toujours en disques pleins plutôt qu'en feuillage. | MEDIUM | `kitchen.ts`, seul arbre ajouté : réduire/retirer les amas responsables des grands disques et ouvrir des découpes dans le motif restant. Garder son emplacement périphérique et l'éclairage actuel. | open |

## Ce qui n'a pas pu être vérifié

Examen séquentiel des images ; **pas de lecture audiovisuelle temps réel ni d'écoute indépendante**. Confort du mouvement à vitesse normale, synchronisation acoustique fine, futur master 1080p, sous-titres et mix final non validés. Aucun nouveau score density/alive revendiqué.

## Recommandation de verrouillage

**NON : ne pas verrouiller l'image pour passer au son et au rendu final.** Le blocage principal reste **#30, mains tronquées avant la poussée**. Achever **#25, continuité physique du trajet électrique**, et **#36, finesse de l'ombre extérieure demandée**. Conserver #10 et #35 validés ; aucune reprise générale du montage, de la voix ou de l'éclairage nécessaire.
