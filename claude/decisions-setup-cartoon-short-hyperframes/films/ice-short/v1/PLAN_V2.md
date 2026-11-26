# Plan V2 : « Why He Put a Coat on Ice » (titre de travail)

Short vertical 1080x1920, anglais, mode histoire vraie. Skill `cartoon-3d-short`.
Durée imposée : 60 s minimum.
Statut : corrections de Codex appliquées, sauf « So how do you keep... », gardé à la demande de Gavri. Passages ajoutés pour la durée, non relus par Codex. Rien n'est enregistré ni rendu.

## 1. Ce qui change depuis la V1

- Le film tourne autour d'une seule attente : un manteau semble réchauffer, donc habiller la glace semble absurde.
- Plus de découverte miracle ni de scieur providentiel : l'isolation se présente comme un ensemble (cale, entre les blocs, entrepôt).
- Les anecdotes de Calcutta sont retirées, avec leur source fragile et leur cible de rire.
- La notice du journal est réduite à deux fragments, sans citation reconstituée.
- L'explication dit « ralentit », et les flèches le montrent : quelques-unes passent.
- Les 100 tonnes arrivent à l'entrepôt, pas seulement dans la cale.
- Nouvelle chute : « He was selling winter to the tropics. No joke. »
- Décors réduits : glace presque opaque, carte au lieu du globe, quai réutilisé.

## 2. Faits et sources

| Fait utilisé | Source | Niveau |
|---|---|---|
| Ship with pond ice from Saugus to Martinique, February 1806 | [Wikipedia](https://en.wikipedia.org/wiki/Frederic_Tudor), [American Heritage](https://www.americanheritage.com/cold-mine) | Recoupé |
| Tudor about 22 | [CS Monitor](https://www.csmonitor.com/1986/0303/hhis.html) | Recoupé |
| Notice : « No joke » | [Mental Floss](https://www.mentalfloss.com/history/surprisingly-cool-history-ice) | Source secondaire, fac-similé non retrouvé |
| Notice : « a slippery speculation » | Wikipedia, Mental Floss | Source secondaire, fac-similé non retrouvé |
| Martinique : manque de stockage et pertes | American Heritage, Wikipedia | Recoupé, mais l'état de la glace à l'arrivée diverge. Le texte dit « heads for the floor » et l'image montre une fonte partielle |
| Premiers profits vers 1810, prison pour dettes en 1812-1813 | Wikipedia | Une seule source consultée |
| Sciure entre les blocs | [American Heritage](https://www.americanheritage.com/cold-mine), CS Monitor | Recoupé. Méthode améliorée avec Wyeth, le texte ne l'attribue à personne |
| Écorce de tanneur et foin dans la cale, 1833 | [Compte rendu de 1836](https://todayinsci.com/T/Tudor_Frederic/IceTradeAmericaToIndia.htm) | Source ancienne, agent de l'entreprise |
| Entrepôt à double paroi (La Havane, 1815) | Wikipedia | Une seule source consultée |
| 180 tonnes, double passage de l'équateur, environ 100 tonnes à l'entrepôt de Calcutta | Compte rendu de 1836 | Source ancienne |
| Départ en mai, arrivée en septembre | Wikipedia, [Scroll.in](https://scroll.in/article/720912/scroll_in) | Recoupé, jour d'arrivée divergent et non cité |
| Premier voyage financièrement raté (montant divergent selon les sources, non cité). Trois cargaisons vers La Havane, lourdes pertes | Wikipedia | Une seule source consultée |
| Essais avec riz, balle de blé et poussière de charbon | CS Monitor | Une seule source. Le texte ne dit pas qu'ils ont échoué |
| Ventes lentes à Calcutta : « the public requires to be habituated to it » | Compte rendu de 1836 | Source ancienne, citation mot à mot |
| Le commerce de la glace l'enrichit : environ 220 000 $ estimés à Calcutta sur 20 ans | Wikipedia | Estimation secondaire, aucun chiffre cité |
| L'isolant ralentit les transferts de chaleur | [Department of Energy](https://www1.eere.energy.gov/buildings/publications/pdfs/building_america/insulation_guide.pdf) | Physique établie |

**Chronologie :** CS Monitor fait commencer les essais dès ses 22 ans. « He's been at it for years » garde donc la question voulue sans dire que l'idée vient après la prison.

## 3. Plan comique

```
Mode : histoire vraie
Contradiction : pour empêcher la glace de fondre sous les tropiques, on l'emballe comme pour l'hiver.
Progression : le journal doute / la glace part vers le sol / La Havane et les dettes, puis la prison / le manteau et 100 tonnes qui arrivent / personne ne se précipite pour acheter
Chute dans la dernière section : « He was selling winter to the tropics. No joke. »
Moments comiques : voir section 6
```

## 4. Script

> He loaded a ship with frozen pond water and sailed it to the tropics.
>
> It's eighteen oh six, and Frederic Tudor is twenty-two. A Boston paper's notice opens with two words: "No joke." Then it hopes this won't prove "a slippery speculation."
>
> It proves slippery. The ice reaches the island. With nowhere cold to keep it, it heads for the floor. The money goes with it.
>
> Next stop, Havana. Three shiploads. Heavy losses.
>
> Profits come. The debts remain. By eighteen twelve, the man selling ice to the tropics is in debtors' prison.
>
> So how do you keep ice cold in the heat? He's been at it for years, with rice, wheat chaff, even coal dust. The answer sounds like the worst idea yet. You give it a coat.
>
> Sawdust between the blocks. Bark and hay around the hold. Double walls on the ice house.
>
> You see, a coat makes nothing hot. It slows heat down. It keeps your body heat in, and the tropical heat out of the ice.
>
> In eighteen thirty-three, a ship leaves Boston for Calcutta with a hundred and eighty tons, and crosses the equator twice. Four months later, about a hundred tons reach storage.
>
> Sales start slowly. One report says the public "requires to be habituated to it."
>
> The ice trade eventually makes him rich.
>
> He was selling winter to the tropics.
>
> No joke.

## 5. Découpage

Temps indicatifs, à recaler sur `words.json`. Environ 3,7 mots/s, plus les pauses.

| Texte | Image | Son | Intention |
|---|---|---|---|
| Hook | Navire simplifié à quai, vue d'ensemble : un gros bloc hissé. Tudor coche une liste, content | Poulie | Sujet lisible d'emblée |
| 1806, le journal | Boston sous la neige. Le journal en gros plan, « NO JOKE. » claque. Deux passants lèvent les yeux du journal vers le navire, un sourcil monte | Papier | Installe la phrase de fin, doute sans foule hilare |
| « It proves slippery... floor » | Martinique, soleil dur. Tudor pose fièrement à côté d'un bloc. Le bloc rétrécit à chaque coupe, la flaque s'étend vers ses chaussures, la pose ne change pas | Gouttes, plus rapides | Gag visible sans le son, fonte partielle |
| « The money... », Havane | Registre : la perte s'inscrit. Carte peinte : trois navires arrivent à La Havane, trois jetons rouges s'empilent, sans naufrage | Plume, trois notes de plus en plus graves | Répétition aggravée, rythme sec |
| Dettes, prison | Registre : une colonne verte qui monte, la rouge reste plus haute. Tudor derrière des barreaux, toujours sa liste en main | Plume, verrou | Comprime la biographie |
| « rice, wheat chaff, coal dust » | Atelier : le même bloc dans le riz, la balle de blé, puis noirci par le charbon. Tudor note, impassible | Choc court à chaque mot | Gag visuel, sans présenter ces essais comme un échec documenté |
| « You give it a coat » | Fond neutre chaud. Un bloc de glace, le silence. Coupe : le même bloc en manteau et écharpe. Il ne bouge pas. Tudor regarde l'objectif | Silence, puis un petit « pouf » | Le gag principal, avec une vraie respiration |
| Sawdust, bark, double walls | Trois plans rapides où le manteau devient la vraie isolation : sciure entre les blocs, écorce et foin dans la cale, entrepôt à double paroi | Trois chocs doux | Passe de la blague au réel |
| Explication | Personnage en manteau : flèches de chaleur qui sortent de son corps et ralentissent. Bloc habillé : flèches qui entrent et ralentissent, quelques-unes passent. Une goutte tombe | Flèches qui freinent, goutte | Les deux directions, sans promettre l'impossible |
| 1833, Calcutta | Carte peinte, trait qui traverse l'équateur deux fois. Compteur à 180 au départ ; il diminue pendant le voyage et le déchargement, puis atteint environ 100 lorsque les blocs sont dans l'entrepôt : blocs imposants | Vagues, compteur | Réussite chiffrée et lisible |
| « Sales start slowly » | Entrepôt plein, un vendeur attend derrière son comptoir, l'horloge tourne. La citation s'affiche sur une page imprimée | Tic-tac, page | Gag d'attente, vise le commerce et non les habitants |
| « makes him rich » | Un résident britannique en costume d'époque reçoit un verre, un glaçon tinte. Le serveur et lui restent neutres | Tintement | Résultat et contexte social, sans moquerie |
| Chute | Le journal de 1806 jauni, posé sur une caisse de glace. « NO JOKE. » puis noir | Musique coupée | Callback sobre |

**Palette :** bleu hiver à Boston, blanc écrasant en Martinique, gris de prison, or à Calcutta.

**Réutilisation :** quai et mer depuis `templates/whale/`, ville depuis `templates/bridge/`. À construire : navire simplifié, glace presque opaque, carte, journal, cale. Manteau par simple coupe, sans simulation de tissu.

## 6. Vérification de l'humour

| Moment | Attente | Ce qui la déjoue | Texte / image | Sans effets ? |
|---|---|---|---|---|
| Notice « No joke » | Une annonce neutre | Elle commence en doutant d'elle-même | Texte : les mots. Image : le sourcil | Oui |
| « heads for the floor » | Arriver, c'est avoir réussi | Le trajet continue vers le sol | Texte : le verbe. Image : flaque et pose figée | Oui |
| « selling ice... prison » | Un vendeur est dans sa boutique | Il est en cellule | Texte : la formule. Image : la liste en main | Moyen, conséquence plus que gag |
| « rice, wheat chaff, even coal dust » | Une liste raisonnable | Elle dérape jusqu'au charbon | Texte : « even ». Image : le bloc noirci | Oui |
| « habituated to it » | Après tant d'efforts, la foule achète | Il faut habituer le public | Texte : la citation. Image : le vendeur qui attend | Oui |
| Bloc en manteau | Il faut refroidir, pas couvrir | On habille la glace | Texte : « a coat ». Image : l'écharpe | Oui |
| Goutte pendant l'explication | Le manteau résout tout | Il ralentit seulement | Image surtout | Moyen, gag secondaire |
| « selling winter... No joke. » | Une morale | Le journal a raison sans le savoir | Texte : le callback. Image : le même journal | Oui |

## 7. Fabrication

1. Valider le script, puis chercher une dernière fois le fac-similé de la notice.
2. Voix, `words.json`, puis `PAUSES` : longues après « the floor », après « You give it a coat », avant « You see » et avant « No joke. »
3. Animatique narrée complète avant tout détail de décor.
4. Monde, personnages, gags, son aux niveaux du skill.
5. Rendu 1080p, sous-titres en dernier, QA, revue plan par plan.

## 7 bis. État au 2026-11-04

Voix et animatique faites : 74,3 s avec les pauses (`animatic.mp4`, simples formes plates). Dernière recherche : fac-similé du Boston Gazette non retrouvé, seules des reprises secondaires existent, avec des variantes. Le script ne garde que deux fragments. Le résultat financier du premier voyage diverge entre sources, donc aucun montant n'est cité.

## 8. Risques restants

- Le texte fonctionne-t-il à la voix avec Piper ? Non testé.
- Les passages ajoutés n'ont pas été relus par Codex. La chronologie reste à contrôler à l'animatique.
- Le film célèbre un entrepreneur dans un contexte colonial : le dernier verre le montre, sans le traiter.
