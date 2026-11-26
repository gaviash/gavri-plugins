Statut : script v3 (fragments courts de la version Claude rétablis aux chutes, retouches physiques Codex gardées) — v2 (fusion Claude × Codex + retouches de Gavri), 2026-11-09. À valider par Gavri avant la voix. Mode : INVENTED STORY.
Fichiers : `SCRIPT_final.txt` (texte nu), `lines.tsv` (voix dirigée), `keys.txt` (mots colorés). Historique : `SCRIPT_claude.txt` (version Claude), `SCRIPT_codex_v1.md` + `lines_codex_v1.tsv` (version Codex), `SCRIPT_merge_v1.txt`/`v2`, relecture `codex_review_merge.md`.
Décisions de Gavri : pas de chute sur le chat (le chat reste au plus un témoin muet du hook) ; ligne 2 = « It's the hottest day of the summer, and his little kitchen feels like an oven. »

# He Heated His Kitchen With an Open Fridge

## Mécanisme réel, sources et limites

Conte inventé : un homme anonyme, une canicule, sa cuisine et son chat. Aucun personnage réel, aucune date ni ville dans la narration. Les actions sont fictives ; le fonctionnement des appareils est réel. Sources consultées le 9 novembre 2026.

Chaîne cause → effet :

1. L'air déjà refroidi dans le frigo s'échappe à l'ouverture → quelques secondes de fraîcheur locale devant la porte. Ce ressenti est réel ; il ne prouve pas que la cuisine entière refroidit. [University of Illinois, Physics Van — Open Refrigerator](https://van.physics.illinois.edu/ask/listing/1790) confirme que des zones froides et chaudes peuvent coexister avec une hausse moyenne.
2. Le frigo est une pompe à chaleur → il prélève de la chaleur à l'intérieur et la rejette par son condenseur dans la cuisine. Ici, on représente un modèle à grille arrière visible. [University of Illinois — Open Refrigerator](https://van.physics.illinois.edu/ask/listing/1790).
3. Le compresseur reçoit du travail électrique → le côté chaud restitue la chaleur prélevée **plus** cet apport : `Q_chaud = Q_froid + W`. Le moteur et le cycle ne fournissent pas deux bonus séparés à additionner une seconde fois. [Daniel V. Schroeder, An Introduction to Thermal Physics, extrait officiel §4.2, p. 1](https://physics.weber.edu/thermal/refrigerators.pdf).
4. Porte ouverte, l'air chaud entre sans cesse → le thermostat de l'appareil du conte continue de demander du froid → le compresseur continue de tourner. Dans le bilan cuisine + frigo, la chaleur déplacée reste à l'intérieur et l'apport électrique finit en chaleur : `Q_net ajouté = W`, sur un cycle, hors stockage transitoire et échanges avec l'extérieur. [Illinois, réponse et suivi nº1](https://van.physics.illinois.edu/ask/listing/1790), [bilan de Schroeder](https://physics.weber.edu/thermal/refrigerators.pdf).
5. Un climatiseur utilise le même principe → son côté chaud rejette la chaleur **dehors**, donc elle quitte la pièce. [US DOE — Home Cooling 101, « How an Air Conditioner Works »](https://www.energy.gov/sites/default/files/2016/11/f34/HomeCooling101.pdf).

Vérifications complémentaires : [Ask a Mathematician / Ask a Physicist](https://www.askamathematician.com/2012/10/q-does-opening-a-refrigerator-cool-down-the-room/) décrit explicitement la bouffée initiale ; la démonstration retenue repose sur les sources primaires ci-dessus. [OpenStax, College Physics 2e, §15.5](https://openstax.org/books/college-physics-2e/pages/15-5-applications-of-thermodynamics-heat-pumps-and-refrigerators) confirme indépendamment le bilan énergétique. Pour Schroeder, l'extrait officiel vérifié est le §4.2 : il ne contient pas l'énoncé de l'exercice 4.8 ; ne pas confondre cet exercice avec l'équation (4.8) du PDF. La page HTML DOE `/energysaver/air-conditioning` renvoie 404 ; le PDF officiel ci-dessus a bien été ouvert.

À ne PAS affirmer ou montrer comme une réalité physique :

- Que la bouffée froide est une illusion, ou que toutes les zones chauffent dès l'ouverture.
- Que le frigo crée une substance « froid », détruit la chaleur, ou souffle simplement l'air intérieur à travers la grille arrière : c'est le fluide frigorigène qui transporte la chaleur dans un circuit fermé.
- Que seul le frottement du moteur explique le surplus ; le bilan inclut **tout** le travail électrique.
- Que tous les modèles ont une grille arrière ou tournent littéralement sans interruption malgré dégivrage, protections ou régulation. Le conte suit un appareil conventionnel en demande continue ; aucun délai ou chiffre universel n'est donné.
- Que la température monte indéfiniment, d'un nombre précis de degrés, ou qu'ouvrir le congélateur double automatiquement la puissance. Deux appareils branchés ajoutent deux apports ; ouvrir leurs congélateurs augmente la demande sans multiplication chiffrée.
- Qu'une pièce réelle est parfaitement isolée. Le bilan explique la contribution de l'appareil ; les échanges avec les murs et l'extérieur déterminent la température finale.
- Que fermer les portes refroidit instantanément la cuisine ou supprime toute chaleur du frigo. Cela réduit ensuite la demande ; les appareils restent branchés et gardent le lait au frais.
- Que le chat comprend la thermodynamique : son comportement est un gag du conte, pas un fait sur les chats.

- Fin de la fenêtre (validée par la relecture Codex) : on dit seulement que le côté chaud rejette sa chaleur dehors une fois le pourtour bouché, ce qui est le principe d'un climatiseur de fenêtre ([US DOE, Home Cooling 101](https://www.energy.gov/sites/default/files/2016/11/f34/HomeCooling101.pdf)). Ne jamais dire que ce bricolage refroidit bien la cuisine ; « the ugliest one ever » reste un jugement esthétique. À l'image : le second frigo débranché, le dos (compresseur + grille) dehors, le pourtour bouché, l'avant ouvert vers la cuisine, pas de givre instantané.

## Comedy plan
Mode (true story, invented story, "Imagine you're...", absurd science or lunar; for the last two, add the ABSURD.md block): invented story. Personnage, lieu et événements inventés, aucune date ni ville ; mécanisme réel et sourcé ci-dessus.
Visual hook (frame 1: who does what in close-up / the effect on the hook's strong word / the witness's astonishment and when): gros plan, l'homme ruisselant ouvre grand la porte du frigo, sûr de lui ; sur HEATED, la grille arrière rougeoie et l'air ondule derrière lui (punch zoom + bouffée de chaleur, plus gros effet des 5 premières s) ; le chat derrière le frigo écarquille les yeux vers 2,8-3,2 s.
Contradiction: il veut refroidir sa cuisine avec une machine qui y rejette sa chaleur.
The question the viewer keeps until the end: comment une machine froide peut-elle chauffer sa cuisine, et va-t-il finir par avoir frais ?
What the viewer sees early without understanding it, and when it is understood: la grille chaude au dos du frigo et la fenêtre fermée à côté, visibles dès le hook ; compris aux lignes 12-13 (la chaleur sort par le dos) et relus aux lignes 17-18 quand le dos passe par la fenêtre.
Who doubts, mocks or misreads the plan, and how they are proved wrong: le héros lui-même se trompe sur la bouffée froide ; le thermomètre puis le beurre fondu le contredisent. Le chat regarde, muet.
The doubter's direct line(s), 1 or 2, short, in quotes (true story: anonymous-line rule below): None, aucun dialogue : le thermomètre et le beurre jouent le rôle du sceptique, à l'image.
The moment the doubters seem right (first try fails, hero thrown out, nothing happens), before the reversal: inversé : c'est le héros qui semble avoir raison, dix secondes de vrai froid sur les orteils (ligne 4), avant le thermomètre.
Everyday analogy for the explanation (something the viewer has lived): balayer des miettes d'un côté à l'autre de sa cuisine : elles ne sortent jamais de la pièce.
What is still unresolved while the explanation plays (a danger, a race, a bet still open): les deux frigos tournent toujours portes ouvertes, la cuisine chauffe, il transpire : va-t-il trouver comment s'en sortir ?
Where the viewer is spoken to directly ("you", "imagine", "think about the last time"): « You see » (ligne 11) et « your kitchen » (ligne 14).
Progression (one problem): first anomaly / attempted fix / more embarrassing consequence / reversal: le thermomètre monte / un deuxième frigo, les congélateurs, il s'installe dedans / le beurre fond dans le frigo / il retourne le frigo dans la fenêtre et réinvente la clim.
One story check: after the first resolution, no new hero, goal or episode starts (if the facts have two, pick one or plant the second from the start): même homme, même cuisine, même but ; la fenêtre est la seule résolution, rien après.
Payoff in the last section (answers the question or re-reads something planted; it can be quiet): le dos chaud, cause du problème, passe dehors : il obtient enfin sa clim, en bricolage.
What the ending re-reads (something the viewer has seen, now with another meaning: the flaw becomes the solution): la grille chaude du dos, le défaut qui chauffait la cuisine, devient la solution une fois tournée vers l'extérieur.
Last line people will argue about in the comments (an obvious word left unsaid, or a claim they want to complete or correct; never an invented fact): « Congratulations, he just reinvented the air conditioner. The ugliest one ever. » Débat attendu : « ça marcherait vraiment ? », « c'est littéralement une clim de fenêtre ».
Concrete exaggeration (at least one, specific to this story): il s'assoit dans le frigo, les pieds dans le beurre ; au matin le beurre a fondu dans le frigo.
Hero named or anonymous (name only if it carries the payoff): anonyme, « he ».
Comic moments: one line each, with the device used
- Hook : il chauffe sa cuisine avec un frigo (paradoxe énoncé comme un fait).
- « for ten glorious seconds, it works » : confiance brièvement confirmée.
- « Clearly, one fridge is not enough. » : understatement, mauvaise conclusion tirée avec assurance.
- Deuxième frigo, congélateurs, pieds dans le beurre : disproportion qui empire.
- « the butter has melted inside the fridge » : le mot qui retourne le sens en dernier.
- « two very expensive heaters » : renversement de fonction.
- Le frigo dans la fenêtre, « The ugliest one ever. » : solution absurde mais juste, chute sèche.

## Hooks candidats
| Hook | Mots | Décision |
|---|---|---|
| He heated his whole kitchen with an open fridge. | 9 | **Retenu** : l'affirmation choquante elle-même, une proposition, He + action au passé + objet. Le plus dur. |
| He opened his fridge to cool his kitchen. | 8 | Version Codex : claire, mais c'est le plan, pas le choc. |
| He turned his kitchen into an oven with a fridge. | 10 | Fort, mais « oven » est maintenant à la ligne 2. |
| He fought a heatwave with an open fridge door. | 9 | Bonne image, pas de paradoxe. |
| He bought a second fridge to cool his kitchen. | 9 | Commence après le premier échec. |
| He left his fridge open all night to beat the heat. | 11 | Long, résultat absent. |
| He cooled his feet by heating his kitchen. | 8 | Paradoxe exact mais trop abstrait à l'oreille. |
| He built a heater out of two fridges. | 8 | Révèle l'escalade. |

## Visual hook (3 premières secondes)
- 0-0,9 s : gros plan trois-quarts, il ouvre la porte en grand, sourire satisfait, sueur ; HEATED = grille arrière qui rougeoie + air qui ondule + punch zoom, impact sonore sourd.
- 0,9-2,1 s : large, la petite cuisine écrasée de soleil, filet d'air bleu sur ses orteils, la grille chaude et la fenêtre fermée visibles (plants).
- 2,1-3,2 s : le chat derrière le frigo, yeux qui s'écarquillent, « ! ».
- Still test à 0,5 s sans son : un homme ruisselant qui ouvre son frigo vers toute la pièce → « pourquoi il fait ça ? ».

## Script (v3.1 : "Inside the fridge" retiré, Gavri 2026-11-09)
He heated his whole kitchen with an open fridge!
It's the hottest day of the summer, and his little kitchen feels like an oven.
So he yanks the fridge door open and plants himself right in front of it!
Cold air pours over his toes, and for ten glorious seconds, it works!
But an hour later, the thermometer on the wall has gone up. Not down.
Clearly, one fridge is not enough.
So he drags in the old fridge from the garage and opens it too!
Then both freezers. Then he climbs inside, feet in the butter!
The motors hum all night. By morning, the butter has melted.
How can a cold machine make a kitchen hotter?
You see, a fridge doesn't make cold. It moves heat!
It grabs the heat inside the box and pushes it out the coils at the back.
With the door open, it grabs heat from the kitchen and dumps it right back in!
It's like sweeping crumbs from one side of your kitchen to the other.
And the compressor runs nonstop, so all that electricity ends up as extra heat.
His two fridges? Two very expensive heaters!
So he unplugs the spare and shoves the first fridge's back out the window!
He seals the gap. Now the heat goes outside!
Congratulations. He just reinvented the air conditioner. The ugliest one ever.

## Thread check
1 hook (big moment) → 2 then : canicule (goal) → 3 so : il ouvre le frigo (plan) → 4 then : froid aux orteils (faux succès) → 5 but : le thermomètre monte (problem) → 6 so : « pas assez de frigos » → 7 so : deuxième frigo → 8 then : congélateurs, il s'installe dedans → 9 but : le beurre fond dans le frigo → 10 so : comment ? → 11-13 then : un frigo déplace la chaleur, porte ouverte il la remet dans la cuisine (why) → 14 so : analogie des miettes → 15 but : l'électricité ajoute de la chaleur → 16 so : deux radiateurs (result) → 17 so : il débranche le second et sort le dos du premier par la fenêtre → 18 then : la chaleur part dehors → 19 so : il a réinventé la clim (payoff).
Clarté à 15 s (lecture éditoriale, pas un test public) : un homme, sa cuisine en pleine canicule, il ouvre le frigo pour avoir frais, et le hook a dit que ça chauffe : on veut savoir comment.

## Humour check
| Moment | Attente | Ce qui la déjoue | Texte / image | Sans effets ? |
|---|---|---|---|---|
| Hook | Un frigo refroidit | Il chauffe la cuisine | Texte : le paradoxe ; image : homme ravi devant la porte ouverte | Oui |
| Dix secondes glorieuses | L'idée absurde échoue tout de suite | Elle marche, un instant | Texte ; image : orteils au frais, sourire | Oui |
| Un frigo ne suffit pas | Il va comprendre | Il en ajoute un | Texte : understatement ; image : il traîne le vieux frigo | Oui |
| Pieds dans le beurre / beurre fondu | Le frigo garde au frais | Le beurre fond dedans | Texte : « inside the fridge » en dernier ; image : beurre écrasé puis flaque | Oui |
| Deux radiateurs | Sa clim gratuite | Deux radiateurs payants | Texte : « heaters » en dernier ; image : il éponge son front | Oui |
| Frigo dans la fenêtre | Il achète une clim | Il en bricole une, affreuse | Texte : « The ugliest one ever » ; image : frigo coincé dans la fenêtre, carton scotché | Oui |

## Mesures (sur le texte, pas encore sur une prise)
230 mots, phrases courtes sur les chutes (STAGING : « Short sentences for a punch »), phrases cause-effet ~13 mots ailleurs. Silence programmé dans `lines.tsv` : 3,25 s (0,45 s après le hook). À 3,7 mots/s : 62,2 s de parole + 3,25 s ≈ 65,5 s. À mesurer sur la prise choisie puis ajuster avec `--tempo` (≤ 1,25) et `--gap-scale` (en gardant ≥ 0,4 s après le hook).

## Mots forts → effets (keys.txt)
| Mot | Couleur | Effet |
|---|---|---|
| HEATED | red | grille qui rougeoie + air qui ondule + punch zoom (hook) |
| WORKS | gold | bouffée bleue sur les orteils, sourire béat |
| BUTTER | pink | pied qui s'enfonce dans le beurre, puis la flaque au matin |
| CRUMBS | cyan | miettes balayées qui restent dans la pièce (insert court) |
| HEATERS | red | les deux frigos virent au rouge, ondulations, il s'éponge |
| OUTSIDE | green | flèche de chaleur qui traverse enfin la fenêtre (insert) |
| UGLIEST | pink | recul large sur le frigo coincé dans la fenêtre, carton scotché |
