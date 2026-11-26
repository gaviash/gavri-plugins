# He Won Olympic Gold on Rat Poison : scénario de production

Statut : film V6 du 2026-11-06 (`final.mp4`), script simple validé par Gavri, corrections de la revue Codex appliquées, miniature (`miniature.jpg`) et description (`DESCRIPTION.txt`) prêtes. Écoute de Gavri attendue. L ancien film est dans `old_v5/`.
Skill : `cartoon-3d-short` (lire `references/STAGING.md` et `references/DENSITY.md`).
Format : environ 65 s, 1080x1920, 30 fps, voix anglaise Fish Audio, sous-titres mot à mot brûlés à la fin.

## Règle de ce film
Un seul fil. Un homme veut finir la course, son état empire, il gagne, il ne peut pas prendre son trophée, et l'homme qui l'a drogué conclut que les drogues aident. Anglais très simple, une idée par phrase. Tout ce qui n'aide pas ce fil part, même si c'est drôle.

Retirés volontairement (ne pas les remettre sans demander) : Carvajal et les pêches, Lorz nommé et « it was a joke », la révélation « one man », les œufs, le mot strychnine, Alice Roosevelt.

## Faits et sources
Mode **true story**. Source principale lue directement : [Lucas, *The Olympic Games, 1904*, 1905](https://www.bandbhac.org.uk/1904lucas.pdf). Le livre emploie des termes racistes d'époque pour Taunyane et Mashiani : ne jamais les citer.

| Dans le film | Source | Note |
|---|---|---|
| 1904, marathon olympique, 90 °F à l'ombre, poussière des voitures | Lucas p. 49-50 | |
| Un seul point d'eau fraîche (« almost no water ») | Lucas p. 51, et un château d'eau p. 55 | Résumé admis par Codex |
| Hicks prend la tête, épuisé | Lucas p. 52, 64 | « in the lead » écarté par Codex : trop affirmatif à ce moment |
| Eau refusée, bouche épongée | Lucas p. 52 | |
| Petite dose de strychnine + blanc d'œuf (montrée sans dosage) | Lucas p. 52 | Poison pour rats à forte dose, stimulant à petite dose : [PopSci](https://www.popsci.com/health/olympic-runner-rat-poison-thomas-hicks/) |
| Veut s'allonger, refusé | Lucas p. 52 | |
| Lorz le double, frais ; Hicks manque de s'effondrer | Lucas p. 52-53, 64 | |
| Lorz est monté en voiture | Lucas p. 46, 62, 64 | La voix le dit, pas les soigneurs |
| Hicks apprend que Lorz est hors course et repart | Lucas p. 53 | |
| Seconde dose, brandy, croit l'arrivée à vingt milles | Lucas p. 53 | |
| Gagne, trop faible pour accepter le trophée | Lucas p. 65-66 | |
| L'homme à la strychnine (Lucas) écrit le livre | Lucas p. 52 et note LA84 | Ne pas dire « the official report » |
| « Drugs are of much benefit to athletes » | Lucas p. 51 | Extrait exact d'une phrase plus longue |

## Script et découpage
**V7 (2026-11-07) :** explication ajoutée, validée par Gavri, à la place de « A tiny dose, to keep him going » : *Rat poison cuts the brakes on your nerves. Too much, and your muscles lock, and you can't breathe. So why give it to him? A tiny dose feels like power.* Voix : `voice/` (182 mots, 65,1 s, phrases de la prise C d'Ethan + 4 nouvelles, `--tempo 1.04`, silences choisis phrase par phrase dans `lines.tsv`). Faits : strychnine bloque le « frein » des nerfs ([CDC](https://www.cdc.gov/chemical-emergencies/chemical-fact-sheets/strychnine.html), [Centre antipoison de Californie](https://calpoison.org/content/strychnine-poisoning)) ; stimulant à faible dose ([Smithsonian](https://www.smithsonianmag.com/history/how-the-1904-marathon-became-one-of-the-weirdest-olympic-events-of-all-time-14910747/), [CIO](https://www.olympics.com/ioc/news/the-strange-case-of-the-st-louis-1904-marathon)). « feels like power » simplifie cet effet stimulant ; rien ne prouve que le produit l'ait fait gagner. Code : `src/videos/marathon_style/`, composition `MarathonStyle`. Les temps et le découpage ci-dessous restent ceux de la V6 ; sauvegardes V6 : `lines_v6.tsv`, `voice_v6_backup/`, `audio/v6/`.

Durée de la voix V6 65,7 s, 159 mots, prise C d'Ethan, `--gap-scale 1.5`. Chaque plan démarre sur un mot : voir `DEFS` dans `story.ts`. 37 plans.

| Temps | Voix | Plans |
|---:|---|---|
| 0.0 | This man won Olympic gold on rat poison. | **1** Lucas tient la fiole au rat barré aux lèvres de Hicks (anomalie dès la 1re image). **2** « Olympic gold » : un officiel lève le trophée, le stade acclame. **3** « rat poison » : gros plan sur la fiole, coup de zoom. **4** Dans le silence : Hicks sursaute, étoiles. |
| 3.5 | His name is Thomas Hicks. | **5** Hicks seul, de face, dossard 20, chancelant. |
| 5.4 | It's the nineteen oh four Olympic marathon. | **6** Stade, 1904, foule, drapeaux : coup de pistolet, départ du peloton. |
| 8.0 | Ninety degrees. Dust everywhere. Almost no water. | **7** Thermomètre à l'ombre, le mercure monte à 90. **8** Le peloton avalé par la poussière des voitures. **9** Le seul puits : un coureur récupère une dernière goutte. |
| 12.4 | Hicks takes the lead, but he can barely run. | **10** Route au couchant, Hicks seul en tête, la voiture à vapeur de Lucas derrière. **11** Travelling de côté : il titube. |
| 15.4 | He asks for water. | **12** Hicks tend la main vers le soigneur. |
| 16.8 | His team says no. | Même plan : le soigneur secoue la tête et lui éponge la bouche. |
| 18.8 | Then they give him rat poison. | **13** Lucas porte la fiole aux lèvres, Hicks sursaute. |
| 20.8 | A tiny dose, to keep him going. | **14** Gros plan fiole, une goutte. **15** Travelling : Hicks repart, étoiles, plus vite. |
| 23.4 | He wants to lie down. | **16** Ses genoux lâchent, les soigneurs arrivent par les côtés. |
| 25.0 | They say no. | **17** Ils le relèvent, les mains sur lui. |
| 26.9 | Then another runner jogs past him, looking brand new. | **18** Un coureur (Lorz, dossard 31) le double en petite foulée. **19** Ce coureur en gros plan, frais, souriant, Hicks flou derrière. |
| 30.1 | Hicks almost collapses. | **20** Gros plan Hicks, choc, ses genoux lâchent. |
| 32.5 | That runner is a cheat. | **21** Retour en arrière, jour : Lorz prend une crampe et monte dans une voiture. |
| 33.9 | He rode in a car. | **22** La voiture, Lorz assis salue des coureurs à pied, klaxon sur « car ». |
| 36.2 | When Hicks hears the cheat is out of the race, he starts running again. | **23** Le soigneur lui parle, le visage de Hicks s'ouvre sur « out ». **24** Travelling : il court à nouveau, sourire. |
| 40.1 | More poison. Some brandy. | **25** Même cadrage que le plan 13, seconde dose. **26** Bouteille BRANDY aux lèvres. |
| 42.5 | Now he thinks the finish is twenty miles away. | **27** Gros plan, yeux en spirale. **28** Bulle : panneau FINISH 20 MILES qui s'éloigne. |
| 45.5 | It's not. He reaches the stadium. | **29** Hicks entre dans le stade, la foule debout. |
| 48.5 | He crosses the line. He wins. | **30** Il casse le ruban, le soigneur le rattrape, chapeaux en l'air, flash. |
| 51.8 | They offer him the trophy. | **31** Fauteuil de la tribune, l'officiel tend le trophée. |
| 53.3 | He's too weak to take it. | Même plan : il tente de lever le bras, le bras retombe, il s'affaisse. |
| 56.1 | The man who gave him the poison wrote a book about the race. | **32** Lucas en gros plan, fiole, sourire. **33** Lucas à son bureau, la plume. **34** La couverture du livre. |
| 59.4 | His conclusion? | **35** Lucas réfléchit, puis trempe sa plume. |
| 61.1 | Drugs are of much benefit to athletes. | **36** La page, la phrase s'écrit mot à mot, sans sous-titre. **37** Dernière image : Hicks effondré dans son fauteuil, yeux en spirale, étoiles, le trophée à côté. |

## Personnages
- **Thomas Hicks** : maillot bleu pâle, short bordeaux, dossard 20, moustache. Son teint devient gris au fil du film.
- **Charles Lucas** : costume sombre, chapeau melon à bande dorée, moustache, jamais nommé. On le reconnaît à la fiole.
- **Le soigneur** : gilet crème, casquette bleue.
- **Fred Lorz** : maillot blanc, short bleu, dossard 31, jamais nommé.

## Mise en scène
- **Ton :** Hicks a failli mourir. On rit de la situation et du livre, jamais de sa souffrance.
- **Fiole :** étiquette avec un rat barré, pour que l'image dise « rat poison » à taille de téléphone. Aucun dosage ni mode d'emploi.
- **Sous-titres :** vers y 1470, « 1904 » en chiffres, pas de sous-titre sur la citation, déjà écrite à l'écran (`voice/words_subs.json`).

## Fabrication
- **Code :** `~/remotion-shorts/src/videos/marathon/`, composition `MarathonShort`. Dans `story.ts`, `DEFS` = [mot, scène, lumière, soleil]. Une scène a sa caméra dans `CAMS` et son action dans `cast.ts`.
- **Voix :** `lines.tsv`, Ethan `536d3a5e000945adb7038665781a4aca`, prises dans `voice_fish_v6/`. Pour changer une phrase : supprimer ses fichiers dans `voice_fish_v6/C/lines/`, relancer `make_fish_lines.py ... --gap-scale 1.5 --dest voice`, puis `gen_words.py`, `words_subs.json`, `subs.ass`.
- **Son :** `audio/marathon_audio.py`, repères calés sur les mots. Sons CC0 via Openverse et Freesound : `audio/fetch_sounds.py`, crédits dans `audio/CREDITS.md`. Musique à voix -24 LU (demande de Gavri : très basse), bruitages à voix -8 LU et 9 dB de moins sous la voix.
- **Rendu :** `finish.sh` (rendu complet, puis mixage et sous-titres ; lancer `marathon_audio.py` avant si le son a changé). Pour une petite correction, rendre seulement les images du plan et les raccorder, comme dans `splice24.sh`.

## Points ouverts
- Écoute de Gavri : voix, équilibre, choix des sons.
- Droits commerciaux de Fish Audio à vérifier avant publication.
- Miniature : scène `60` hors chronologie (`INPUT='{"thumb":true}'`, image 0, échelle 1), texte ajouté par `thumbnail.py`.
