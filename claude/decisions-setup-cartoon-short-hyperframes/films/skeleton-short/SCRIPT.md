# His Skeleton Resigned During the Robbery — scénario de production

Statut : script validé par Gavri le 2026-11-06, fin avec les barreaux incluse. Rien n'est encore produit (ni voix, ni animatic, ni rendu). Prochaine étape : la voix.
Skill à suivre : `cartoon-3d-short` (lire aussi `references/STAGING.md`, `ABSURD.md`, `DENSITY.md`).
Format : 65 s, 1080x1920, 30 fps, voix off anglaise (Fish Audio), sous-titres mot à mot brûlés à la fin.
Fichiers : ce document + `lines.tsv` (voix dirigée pour `make_fish_lines.py`).
Idée d'origine : Codex, 2026-11-06. Histoire retravaillée ensuite.

## Faits réels et limites de vérité
- Mode : **invented story**. Aucun lieu, aucune date, aucune personne réelle. Ne jamais présenter ça comme vrai.
- Seul fait réel cité : un squelette adulte compte 206 os, chiffre standard (peut légèrement varier selon les os sésamoïdes). Source : https://www.discovermagazine.com/how-many-bones-are-in-the-human-body-and-other-fascinating-facts-about-45520
- Le squelette autonome est une convention fantastique assumée. Le film n'affirme rien sur l'anatomie.

## Plan comique
- Mode : invented story.
- Titre (8 mots max) : His Skeleton Resigned During the Robbery.
- Ce qui cloche dès la première image : un voleur plié en deux sur l'appui d'une fenêtre de banque, pendant que son squelette sort par son col.
- Question ouverte : comment fuir quand ce qui te fait tenir debout refuse de travailler avec toi ?
- Règle unique : le squelette de Lenny peut sortir, rentrer et le commander. Sans lui, Lenny reste vivant et conscient, mais mou. Personne ne s'en étonne.
- Contradiction : Lenny a besoin du squelette pour fuir, et le squelette veut devenir policier.
- Progression : démission / remplacements bricolés / négociation / le squelette revient et le livre lui-même / retournement : sans os, les barreaux ne servent à rien.
- Chute (dernière section) : "Nobody had thought about the bars." Lenny se déverse à travers les barreaux.
- Indice planté : au plan 35 les menottes glissent de ses poignets mous et tombent. Aucun personnage n'y prête attention, le spectateur si, et la fin paie ce détail.

## Moments comiques (contrôle d'humour)
| Moment | Attente | Ce qui la casse | Texte / image | Procédé |
|---|---|---|---|---|
| "Folded." | Un voleur s'enfuit | Il ne peut plus bouger | Le mot final / le corps plié | Understatement |
| "Lenny had blamed arthritis." | Un préavis se remarque | C'était ses douleurs de genou | Le texte révèle / flash-back du genou (plan 8) | Sur-littéral |
| "Must have backbone. It qualified." | Une affiche banale | Le squelette remplit la condition | L'affiche + "qualified" / le crâne hoche la tête | Jeu de mots visible |
| "Then a dog took his left leg." | Les béquilles tiennent | La jambe est une baguette | Le mot "leg" en dernier / le chien part avec | Mot retourné à la fin |
| "Ten percent. Half. The whole bag." | Il va céder | Refus de plus en plus calme | Le texte monte / le sac glisse vers le squelette | Disproportion |
| "One last job." | Un coup criminel | Le job est de l'arrêter | Sens révélé quelques secondes plus tard | Double sens |
| Les mains qui avouent | Il s'est échappé | Son corps le dénonce | Lenny hurle des yeux, ses mains travaillent | Trahison physique |
| "...the bars." | Justice est faite | Il n'a plus d'os | Le mot final / il coule entre les barreaux | Paiement de l'indice |

## Personnages
**Lenny Pike** : quarantaine, rondouillard, maillot rayé noir et blanc, loup noir, bonnet noir, chauve sous le bonnet. Très sûr de lui. Reste expressif quand il est mou : ses yeux jouent tout.
- Il joue par les yeux, le visage déformé, les doigts qui remuent. Toujours vivant et conscient.
- États de la carte : debout / plié sur l'appui / flaque (tête posée sur un tas de tissu) / rafistolé (balai, baguettes visibles sous le tissu) / unijambiste / mou en brouette / coulant à travers les barreaux.

**Le squelette** : ivoire crème, os simples et arrondis, crâne rond, petits yeux points dans les orbites pour le regard. Jamais effrayant, jamais de sang, pas d'anatomie. Silencieux, poli, digne, gestes d'employé de bureau.
- Geste signature : **il ajuste son couvre-chef de deux doigts**. Bonnet volé dans la première image, casquette de police à la fin (même cadrage, même geste).
- Sortie : comme quelqu'un qui retire un pull par le col, le corps de Lenny se dégonfle en même temps.

**Rôles secondaires**
- Une guichetière de banque qui continue à compter ses billets.
- Le chien, heureux, avec la baguette.
- La policière du bureau, impassible, qui tend les menottes et pousse la brouette.
- 3 à 8 figurants par lieu public, chacun avec un rôle, qui jugent la situation normale.

## Lieux et palettes
| Lieu | Lumière | Couleurs |
|---|---|---|
| A. Façade de banque, trottoir | jour | pierre crème, stores sarcelle, ciel bleu |
| B. Rue commerçante | jour | façades ocre et framboise, volets verts |
| C. Boulangerie et ruelle | jour, ombre violette | jaune chaud, auvent rouge, briques |
| D. Commissariat, extérieur | fin d'après-midi | briques marine, lampe bleue |
| E. Commissariat, intérieur | lumière rasante par fenêtres | vert administratif, bois, classeurs |
| F. Cellule | golden, ombres de barreaux au sol | gris-vert froid, tache de lumière pêche |
| Flash-back (plans 6 à 8) | teinte pâle, brève | jaune pâle |

## Script et découpage
Temps estimés à 2,9 mots/s + silences (159 mots, 65 s) : à recaler sur `words.json` après la voix. Cible 65 s : régler avec `--tempo` et `--gap-scale`, ne pas regénérer. Si la voix dépasse, couper d'abord dans les silences, jamais le chien, le demi-tour ni les barreaux.
Chaque ligne a au moins un changement visible. 39 cadrages, soit environ 1,7 s par plan.

| # | Temps | Voix off | Plans (cadrage + action) | Son |
|---|---:|---|---|---|
| 1 | 0.0 | Halfway through the robbery, his skeleton resigned. | **1** Plan moyen, fenêtre de banque : Lenny enjambe l'appui, sac à la main, le crâne sort déjà de son col. Jamais d'extrême gros plan. **2** Plus serré : le crâne se retourne vers Lenny, un bras sort. | cliquetis d'os |
| 2 | 3.2 | It climbed out through his collar. | **3** Le squelette finit de sortir, comme d'un pull ; le corps se dégonfle, jambes d'abord. | os, soupir de tissu |
| 3 | 5.2 | Lenny stayed on the windowsill. Folded. | **4** Plan large de la façade : Lenny plié sur l'appui. Le squelette prend son bonnet et l'ajuste de deux doigts. **5** Gros plan : les yeux de Lenny, seuls encore actifs. | petit « flop » |
| 4 | 8.0 | Two weeks earlier, all two hundred and six bones had given notice. | **6** Flash-back, teinte pâle : Lenny pendant un autre cambriolage, un os tapote de l'intérieur un calendrier. **7** Insert : la lettre « NOTICE », longue colonne de petites signatures qui défile. | papier, plume très rapide |
| 5 | 12.2 | Lenny had blamed arthritis. | **8** Flash-back : Lenny se masse le genou et grimace. **9** Retour au présent, sonnerie d'alarme : cloche vibrante en contre-plongée, pigeons qui s'envolent. L'alarme n'est pas dite, seulement vue et entendue. | craquement de genou, puis ALARME |
| 6 | 14.2 | He could still steal. He just couldn't stand. | **10** Lenny tombe de l'appui en flaque sur le trottoir, le sac lui atterrit dessus, sa main molle se referme dessus. **11** Il essaie de se lever et se replie comme un tuyau. | « flop », sac lourd |
| 7 | 17.8 | Across the street: Police wanted. Must have backbone. | **12** Plan large de la rue : le squelette traverse et s'arrête, Lenny flou au premier plan, son regard le suit. **13** L'affiche en plan serré : « POLICE WANTED. MUST HAVE BACKBONE. », sous-titres écartés. | pas d'os, sting bureaucratique |
| 8 | 21.1 | It qualified. | **14** Le squelette regarde sa colonne, la tâte, hoche la tête, décolle l'affiche et part vers le commissariat. | deux « tocs » sur les vertèbres |
| 9 | 22.4 | To catch it, Lenny needed legs. | **15** Yeux de Lenny : du squelette qui s'éloigne au balai et aux baguettes de la boulangerie. | musique légère |
| 10 | 24.4 | A broom for a spine. Two baguettes. | **16** Le balai entre par le col, Lenny se redresse d'un coup. **17** Les baguettes entrent dans le pantalon. **18** Plan en pied : raide, fier, sac à la main. | « pop », deux « shlok » |
| 11 | 27.1 | He took four proud steps. | **19** Il marche, raide, dans la ruelle ; chaque pas fait crac. | 4 pas croustillants |
| 12 | 28.9 | Then a dog took his left leg. | **20** Le chien entre dans le cadre, renifle, tire. **21** Il s'enfuit avec la baguette, queue en l'air. **22** Lenny penche lentement, regard caméra. | croc, chute lente |
| 13 | 32.1 | He hopped to the station. One baguette. | **23** Plan large, commissariat : Lenny sautille, courbé, baguette pliée. Le squelette fait la queue devant. | sautillements mous |
| 14 | 34.7 | He offered ten percent. Half. The whole bag. | **24** Lenny tend des billets, le squelette continue son formulaire. **25** Plus de billets. **26** Le sac glisse vers lui : il le regarde avec désapprobation, le repousse d'un doigt et pointe l'affiche. Il veut quitter le crime. | billets, plume |
| 15 | 37.9 | Finally, he swore: no more crime. | **27** Gros plan : Lenny, main molle levée comme un serment. | la musique s'arrête |
| 16 | 40.2 | The skeleton agreed to come back. For one last job. | **28** Le squelette réfléchit, tend la main ; Lenny la serre de ses doigts mous. Regard du squelette vers le commissariat. | poignée d'os |
| 17 | 44.6 | Lenny had legs again. He grabbed the bag, and ran. | **29** Le squelette rentre par le col et rend le bonnet ; Lenny se regonfle, ravi, balai et baguette tombent. **30** Il attrape le sac, pivote vers la rue, deux enjambées. | os qui s'emboîtent, ding, musique d'évasion |
| 18 | 48.1 | His legs walked him to the front desk. | **31** Plan large : pieds vers le comptoir, buste tendu vers la sortie, yeux paniqués. Le contrôle du corps doit être évident, sinon on croit qu'il se rend. | pas réguliers de bureau |
| 19 | 50.9 | His right hand returned the money. | **32** Comptoir : la main droite vide le sac, billet après billet, malgré le regard de Lenny. | billets, tampon |
| 20 | 52.9 | His left hand signed the confession. | **33** Insert : la main gauche signe, très appliquée. Les poignets se tendent, la policière pose les menottes. | stylo, clic |
| 21 | 55.2 | Job done. The skeleton left. | **34** Le squelette sort du col en saluant, Lenny coule. **35** Contact bien visible : les menottes glissent de ses poignets mous et tombent. Le spectateur le voit, aucun personnage ne regarde. | menottes au sol, bien audibles |
| 22 | 57.7 | Lenny got a cell. | **36** La policière pousse la brouette dans la cellule et la bascule : Lenny s'étale au sol, sous les ombres des barreaux. | porte qui claque |
| 23 | 59.2 | His skeleton got a badge. | **37** Le squelette reçoit insigne et casquette, geste signature, même cadrage que le plan 4. | fanfare minuscule |
| 24 | 61.7 | Nobody had thought about the bars. | **38** Lenny regarde les barreaux, puis son bras. Temps. **39** Il se déverse entre deux barreaux, le visage passe en dernier, plop de l'autre côté. Il regarde l'objectif et sourit. Noir. | silence, « glou-glou » mou, « plop » |

## Mise en scène et règles visuelles
- **Pas d'horreur.** Sortie et retour restent élastiques et propres, comme un vêtement. Aucune chair, aucun organe, aucun sang.
- **Écrans lisibles** : affiche et lettre sont les seules écritures à lire. Pas d'étiquettes explicatives dans le monde. Titres de vitrines drôles autorisés.
- **Geste signature :** plans 4 et 37, même cadrage, pour la rime visuelle.
- **Continuité :** le squelette garde le bonnet du plan 4 au plan 29, où il le rend à Lenny ; au plan 34 il part sans. Lenny traîne le sac jusqu'au plan 26, et il reste au sol pendant la poignée de main.
- **Causalité :** préparer, contact, résultat, réaction pour le chien, la main sur le billet, les menottes qui glissent.
- **Placement des sous-titres** : départ vers y 1470. Vérifier en priorité les plans 13, 16, 17, 20, 21, 22, 32, 33, 35 et 39 : l'affiche, le balai, la baguette, les menottes et les barreaux portent l'histoire.
- **Densité :** viser environ 1,7 s par plan, sets d'au moins 3 couches, figurants avec un rôle, ombres (stores, auvent, barreaux).

## Production (assets à créer)
Départ conseillé : copier `templates/whale/` (poses, gags, arrows) ou `templates/bridge/` dans `src/videos/skeleton/`, composition `SkeletonShort`. Dossier du projet : `~/skeleton-short/`.

À dessiner dans `toon.ts` (voir `Pen`) :
- Squelette : poses debout, marche, salut, écriture, hoche la tête, ajuster le chapeau. Crâne avec yeux points.
- Lenny : `limpFold`, `limpPuddle`, `limpBarrow`, `limpPour(t)` (déformation progressive par `t`, l'élément le plus délicat, à tester tôt), `patched` (balai + baguettes), `oneLeg`.
- Transition sortie/retour du col : la carte du squelette monte depuis le col, masquée par le tissu, le corps change de pose en sync. Prototype avant tout le reste : masque du col et silhouettes intermédiaires, une simple translation fait « panneau ». Passage des barreaux : garder le visage lisible jusqu'au bout.
- Props : sac, baguette, balai, lettre longue, affiche, formulaire, menottes, brouette, casquette, insigne, cloche, chien.

Lieux : ville Kenney recolorée (A, B, C, D) ; intérieurs E et F à construire (`build.ts`) ; barreaux en géométrie fine pour de vraies ombres.

Son :
- Mix : musique voix -14 LU, SFX voix -6 LU, master -14 LUFS.
- Musique : piste réelle ou générée, instrumentale clairsemée, à demander à Gavri. Coupes de silence sur "It qualified", "left leg", "Job done", "the bars". Alarme audible dès le plan 9, sans voix off. Temps forts écrits en `fr(frame)`.
- SFX : os (claquements secs, légers), plis de tissu mou, pas croustillants de baguette, tampon, plume, menottes qui tombent, "plop" final.

Voix :
- Voix de départ : Jordan (`79d0bd3e4e5444b18f7b6d89b5927bf1`), 3 prises A/B/C, `s2.1-pro-free`, temp 0.85.
- Gavri écoute et choisit. Vérifier les droits commerciaux avant publication.

## Ordre de travail
1. Validation du script par Gavri : faite le 2026-11-06.
2. Voix, `words.json` corrigé, `shots` calés.
3. Prototype des 3 cartes à risque : sortie du col, `limpFold`, `limpPour`.
4. Animatic avec voix ; revue Codex.
5. Sets, acteurs, rendu, son, sous-titres, QA (`short_qa.py`, `density_check.py`), revue Codex finale.

## Points ouverts
- Durée : à confirmer sur la voix réelle, l'estimation ne vaut que pour la vitesse de Jordan.
- Fin : la version actuelle laisse Lenny s'échapper. Alternative plus sage : finir sur "His skeleton got a badge.", le plan 37 fonctionne seul, mais on perd le paiement des menottes.
- À tester en priorité dans l'animatic : les plans 29-30 (3,5 s pour la rentrée, le regonflement et le départ) et 38-39 (3,3 s pour le regard, la compréhension et le passage). Le silence final peut être allongé si besoin.
- Personne n'a écouté la voix : aucune prise n'existe encore.
- Revues Codex : `codex_review.md` (version 80 s), `codex_review_65.md` (version 65 s).
