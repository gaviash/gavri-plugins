# Bilan technique : notre film et la référence (5 novembre 2026)

Notre film : `~/ice-short/final.mp4`. Référence : `ref/ref.mp4`, à garder en local.
Rapport complet de Codex (toutes les catégories, horodatages, fichiers) : `codex_tech.md`.

## Conclusion

Le moteur n'est pas le problème : visages, encre, flou et ombres de décor tiennent la comparaison.
L'écart vient de ce qu'on met devant la caméra et de ce qui s'y passe : moins d'événements, moins de surfaces riches, moins de monde, et une musique mécanique.

## Mesures

| Mesure | Nous | Référence |
|---|---:|---:|
| Segments de cadrage (relevé de Codex) | 21 | 36 |
| Durée moyenne d'un segment | 3,23 s | 1,85 s |
| Plan le plus long | 9,03 s | 4,00 s |
| Changement d'image moyen (mesure Claude) | 14,2 | 32,9 |
| Images presque fixes (mesure Claude) | 11,1 % | 0 % |
| Pixels qui changent par image, médiane (mesure Codex) | 0,93 % | 5,18 % |
| Luminosité moyenne (mesure Codex) | 0,70 | 0,56 |
| Saturation moyenne | 0,41 | 0,42 |
| Définition | 1080 x 1920 | 1440 x 2560 |
| Volume | -14,4 LUFS | -13,9 LUFS |

## Ce qui manque, par ordre d'impact

1. Fréquence des événements. Nous : atelier 7 s (24,9-31,9), plateau du manteau 5,7 s (31,9-37,6), explication 9 s (43,1-52,1). Référence : un changement de cadrage ou d'action toutes les 1,85 s.
2. Jeu des personnages. Nous : poses longtemps identiques, Tudor réagit peu au manteau (36,1). Référence : objets tenus, bras levés, sueur, étoiles, spirales, bouches qui changent. `SWAPS` est vide dans `cast.ts`.
3. Ombres. Référence : feuilles de palmier sur façades, toits et volets (20,5), silhouettes sur les blocs (65). Nous : `actorShadow` est à false le jour et en hiver, donc les acteurs n'ont qu'une tache au sol, et nos palmes sont de grandes feuilles pleines.
4. Décors et foule. Référence : quai en diagonale, façades de couleurs variées, 6 à 8 personnages (4-5,5 et 20-22,5). Nous : souvent 1 ou 2 personnages de face devant un fond simple.
5. Glace et matières. Nos blocs sont des boîtes à angles droits (`iceBlock`) avec une seule texture, ce qui donne un mur de cases (41,5 et 57-60). Référence : angles arrondis, variations, rangées en perspective.
6. Fonte. Nous : un seul bloc qui rétrécit (22,5-23,5). Référence : plusieurs blocs à des vitesses différentes et une flaque irrégulière qui s'étend (24-25,8).
7. Caméra et profondeur. Nous : surtout des vues frontales et une poussée lente, avec des sujets petits (2-3, 32-37). Référence : diagonales, gros plans de réaction, éléments flous devant l'action (39-40,5, 61,6-62,5).
8. Lumière. Nous : atelier et plateau jaunes uniformes, longue zone jaune de 32 à 52 s. Référence : rayon de fenêtre (28,5-30,5), passage du jour au couchant et à la nuit (44-46).
9. Effets. Nous : fumée de charbon crème (30-31,5), bateau de carte qui avance par paliers, car `ql` est limité à 60 niveaux, beaucoup de petites flèches orange. Référence : vapeur douce (48,2-48,8), éclats sur les objets, peu de grandes flèches contrastées (53-58,5).
10. Flou de l'étang. Nos plans ajoutés tournent à l'horloge 3000+, après la dernière clé de `DOF`, donc sans flou de fond (10-11).

## Ce qui est déjà meilleur chez nous

- Carte et compteur de tonnes (52-60) : plus clairs que la référence.
- Sous-titres : plus gros et plus lisibles sur téléphone, même s'ils cachent parfois une main.
- Marge de crête et stéréo : -1,8 dBTP contre -0,9, et un champ plus large. La référence est presque mono.
- Grain, aberration, 60 images/s, nouveau moteur : inutiles. Codex et Claude concluent tous deux que ce n'est pas là que se joue l'écart.

## Plan proposé pour une V6, sans toucher au script ni à la voix

Lot 1, vie et cadrage (le plus rentable) :
- recouper les trois longs passages, environ 10 à 15 nouveaux cadrages ;
- resserrer les plans où le sujet est petit ;
- montrer le stock de trois quarts ;
- 3 ou 4 vrais gestes avec anticipation, maintien et retour ;
- flou sur l'étang, bateau continu sur la carte, moins de flèches et plus grandes.

Lot 2, lumière et matière :
- ombres d'acteurs de jour, à tester plan par plan ;
- palmes à folioles qui projettent leur motif ;
- blocs arrondis avec 3 textures ;
- fonte de plusieurs blocs avec flaque irrégulière ;
- fenêtre et rayon de lumière dans l'atelier ;
- fumée gris charbon.

Lot 3, décors :
- quai de Martinique en diagonale avec façades colorées ;
- 3 à 5 figurants variés sur deux scènes ;
- accessoires dans l'atelier ;
- détails des voiles et du manteau.

Lot 4, son : nouvelle musique, puis vérification du volume des bruitages.

Le rendu complet est à refaire, et les repères audio à recaler si des gestes bougent.

## Musique

Personne n'a écouté, ni Claude ni Codex : ce qui suit vient de mesures.

- Morceau de la référence non identifié : aucun résultat Shazam sur 3 extraits de 12 s, voix retirée. Ça ne prouve ni une création originale ni une génération par IA.
- Instruments de la référence non identifiés de façon fiable. Elle semble être en do majeur, et son jeu paraît moins mécanique que le nôtre.
- Notre musique : presque rien au-dessus de 1,5 kHz (0,7 % de l'énergie) et une grille rigide, un oom-pah de tuba et de banjo à 118 BPM. C'est le défaut le plus net : son synthétisé, sourd et répétitif.
- Volume : hors voix, nous sommes environ 5 LU sous la voix, la référence environ 12 LU. Estimation imparfaite, la séparation de la référence n'étant pas propre. Nos bruitages à -6 LU sont peut-être trop forts : à vérifier à l'oreille.

| Outil | Coût | Droits | Pour nous |
|---|---|---|---|
| ElevenLabs Music | 1 $ le premier mois, puis 6 $/mois, environ 33 min de musique | Usage commercial dès Starter, sauf film, TV, radio et grands jeux ; plan individuel | Premier essai : musique sur mesure |
| YouTube Audio Library | Gratuit | Monétisable, sans revendication Content ID pour les titres « copyright-safe » ; filtrer « Attribution not required » | Solution de secours, à essayer aussi |
| Suno Pro | 10 $/mois, 20 téléchargements | Commercial sur offre payante, rien sur l'offre gratuite ; protection par le droit d'auteur non garantie | Deuxième essai ; séparation des pistes incluse |
| Epidemic Sound | Prix non affiché sur la page lue | Licence directe ; 55 000 titres, 250 000 bruitages | Si vous voulez aussi une banque de bruitages |
| Pixabay | Gratuit | Certains titres sont enregistrés Content ID, garder le certificat | À éviter si vous monétisez |

Aucun de ces outils n'a été testé par nos soins. Udio est déconseillé par plusieurs comparatifs (téléchargements suspendus), point non vérifié à la source.

Prompt à essayer :

> Instrumental comedy underscore for a 68-second narrated history cartoon. Playful, dry, slightly mischievous, 1800s maritime flavour without being a sea shanty. Acoustic pizzicato strings, clarinet, light hand percussion, a little glockenspiel. Sparse, leaves room for a voice, no vocals, no heavy drums, no big drops, no build-ups. Natural human timing and small variations between phrases. Short pauses and playful stops, changes colour every 8 bars.

## Limites

Passes visuelles : 1 image/s puis 5 images/s sur les deux films entiers, 30 images/s sur 6 moments par film pour Claude, 22 moments d'une seconde pour Codex. Moteur de la référence inconnu : Codex penche pour une scène 3D avec personnages dessinés, peut-être Blender, avec une confiance moyenne à faible. On reprend des techniques, jamais ses plans ni ses personnages.
