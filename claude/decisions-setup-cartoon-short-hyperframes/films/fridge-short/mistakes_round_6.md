# Defects, round 6 — He Heated His Kitchen With an Open Fridge

Fichier revu : `~/remotion-shorts/out/fridge/anim7_voice.mp4`. **SHA-256 `9921590f1abc090ec5d11414768a0cba9f6d9f055a9f908ddb429392887382d3`**.

**Image encore non verrouillable : 1 corrigé (#36), 2 partiellement corrigés (#25, #30), aucun non corrigé. Un seul blocage : #30 pendant le glissement du frigo horizontal.** Aucun nouveau défaut indépendant confirmé. #10 et #35 restent validés ; choix acceptés #1, #2, #4, #11 et #29 fermés. Absence de sons et de sous-titres prévue.

**Écritures limitées à `review_v7/` et au présent rapport. Aucun code, voix, script de production ou vidéo modifié ; aucun rendu Remotion lancé.**

## Preuves et méthode

Skill demandé relu, ainsi que DENSITY (« Review »), STAGING (« Contacts »), Ponytail full et le round 5. Lecture seule ciblée de `cast.ts` pour comprendre les contacts.

- Source : **540×960, 30 i/s, 1 952 images, f0–f1951**, durée vidéo 65,067 s ; décodage complet sans erreur.
- Extraction personnelle : **117 images consécutives**, f1420–1470 et f1625–1690, dans [frames30](review_v7/frames30/) ; **17 images**, f1860, f1866…f1950 et f1951, dans [exterior5](review_v7/exterior5/).
- Passe générale à 5 i/s : **327 images**, f0, f6…f1950 et f1951, dans [frames5](review_v7/frames5/). **30 planches examinées**, [index](review_v7/sheet_index.json).
- Contacts examinés aussi en natif et en images complètes à **270×480** ; comparaisons anim6/anim7 à frame identique dans [defects](review_v7/defects/). Les crops agrandis servent uniquement au diagnostic.

## 1. Verdict technique

Le débordement des mains hors de la carte est résolu. **#30 reste partiel : après la bascule, les mains et les avant-bras disparaissent derrière la tête.** #25 ne présente plus les anciens morceaux dépassant sous le sol, mais une liaison continue prise–moteur n'est toujours pas clairement visible.

## 2. Verdict lisibilité

La préparation et la bascule se comprennent. En revanche, **f1658–1682, le frigo glisse devant un héros dont le visage semble faire l'appui**, sans bras lisibles. Cela se voit dans les images complètes à taille téléphone, sans crop : [séquence à 270×480](review_v7/defects/30_phone_sequence.jpg). La réserve sur le cordon gêne beaucoup moins : prise, impulsion puis moteur éclairé donnent encore la relation électrique.

## 3. Verdict proximité de la référence — lumière et décor

**#36 corrigé :** les grandes masses pleines ont laissé place à de petites taches séparées, de tailles variées. Elles restent stylisées, mais remplissent désormais leur rôle de feuillage périphérique. Soleil, façades et hiérarchie du décor conservés ; comparaison aux références écrites uniquement.

## Contrôle de chacun des 3 défauts ouverts au round 5

| # | Time (s) / frame | Shot | Verdict round 6 | Constat dans anim7 |
|---:|---|---:|---|---|
| [25](review_v7/defects/25_comparison.jpg) | 47,87–48,67 / f1436, f1448, f1460 | 17 | **Partiellement corrigé** | Dépassement sous le sol supprimé. Le trajet reste largement masqué par la prise et le compresseur ; l'impulsion ne permet pas de suivre un fil continu. Réserve non bloquante au téléphone. |
| [30](review_v7/defects/30_comparison.jpg) | 54,73–56,07 / f1642–1682 | 19 | **Partiellement corrigé** | Deux mains entières avant rotation f1642–1646, puis encore visibles f1651/f1654. Elles se confondent ensuite avec la tête ou passent derrière elle f1658/f1668/f1678/f1682 ; l'appui disparaît pendant le glissement. |
| [36](review_v7/defects/36_comparison.jpg) | 62,40–65,03 / f1872, f1908, f1951 | 22 | **Corrigé** | Ombre morcelée, espaces d'herbe entre les touffes ; plus de grands disques dominants. |

## Nouveaux défauts et effets secondaires des corrections

**Aucun nouveau numéro.** L'occultation des bras reste dans #30. La passe générale conserve notamment #10 f654–660, #14 f738/f750/f756 et nuit/réveil, #27 f1625–1632, #34 f606/f1326 ; #35, le comparatif extérieur et le coin de scotch restent lisibles f1752/f1872/f1908.

## Relevé des défauts restants — une ligne par défaut actif

Retouches proposées seulement ; aucune appliquée.

| # | Time (s) / frame | Shot | Problem (what the viewer sees) | Severity | Fix (smallest specific change) | Status |
|---:|---|---:|---|---|---|---|
| [30](review_v7/defects/30_phone_sequence.jpg) | 55,27–56,07 / f1658–1682 | 19 | Le héros semble pousser avec le visage ; mains et avant-bras masqués pendant le glissement. | MEDIUM — bloquant | Case19, seule phase horizontale : décaler le contact et/ou le héros pour dégager les avant-bras du visage, tout en gardant les mains sur le frigo. Conserver l'appui initial validé ; vérifier f1658–1682 à 270×480. | open |
| [25](review_v7/defects/25_phone.jpg) | 47,87–48,67 / f1436–1460 | 17 | Liaison prise–moteur encore peu lisible, malgré la suppression des tronçons aberrants. | LOW — non bloquant | Si retouche : dégager un court trajet visible entre prise et moteur, avec l'impulsion dessus. Pas de reprise du cadrage général. | open |

## Ce qui n'a pas pu être vérifié

Examen séquentiel des images ; **pas de lecture audiovisuelle temps réel ni d'écoute indépendante**. Fluidité à vitesse normale, synchronisation acoustique fine, master 1080p, sous-titres et mix final non validés. Aucun nouveau score density/alive revendiqué.

## Recommandation de verrouillage

**NON : corriger uniquement #30, l'appui masqué pendant le glissement horizontal, avant de verrouiller l'image et de passer au son et au rendu final.** Ce défaut reste visible au téléphone. **#25 ne bloque pas ; #36 est validé.** Aucune reprise générale du montage, de la voix ou de l'éclairage nécessaire.
