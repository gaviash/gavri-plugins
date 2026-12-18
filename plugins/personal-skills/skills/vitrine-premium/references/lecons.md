# Leçons : d'une V1 fade à une V2 réussie

Projet réel : site vitrine d'une bakery, trois directions, landing + commande + fiche produit. V1 jugée « fade, générique » malgré une identité riche. V2 jugée réussie le jour même.

## 1. Pourquoi la V1 était fade

1. **Brief prudent suivi à la lettre** (« une seule action visuelle », « pas de boucle », « pas de librairie »), alors qu'il contredisait les références. Conflit non signalé.
2. **Références lues, pas regardées** : des rapports écrits ne transmettent ni rythme ni technique.
3. **Matériaux plats** : photos rectangulaires uniquement. Les effets mémorables reposent sur des objets détourés.
4. **Pas de stack pro** : CSS et un peu de JS ne suffisent pas pour des scènes épinglées, des titres découpés, de la physique.
5. **« Maquette » mal comprise** : esquisses livrées, rendu final attendu.
6. **Alternatives hors cible** : originales, mais sans l'énergie des références.
7. **Mouvement décoratif** : effets isolés, aucun récit.

## 2. Ce qui a fait la différence

1. Références ouvertes en vrai, stack identifiée et reprise.
2. Kit d'assets d'abord : détourés, logo transparent, fragments réels, tranches, versions légères.
3. Trois directions de mouvement proposées, choisies, construites en parallèle.
4. Contrat par chapitre : intro passable, héros vivant, bandes liées au scroll, scène épinglée réversible, traversée d'un élément de packaging, carte horizontale en 3D, fin jouable, View Transitions.
5. Fond qui alterne par chapitre : le levier de rythme le plus rentable.
6. Production de studio : constructeurs en parallèle, relecteur indépendant, boucle de correction.
7. Mesures : captures image par image, paliers, audit 7 largeurs, preuve que la page bouge.
8. Textes humanisés et vrais ; « photo d'ambiance » quand la photo ne montre pas l'offre exacte.

## 3. Impeccable a-t-il bridé la V1 ?

**En partie, comme amplificateur. La cause principale était l'exécution.**

Ce qui a poussé vers la retenue :
- « le brief gagne » a verrouillé un brief prudent au lieu de faire émerger le conflit ;
- les réglages de sobriété (Impeccable, frontend-design) : « un seul moment orchestré », « mouvement non déclenché avec parcimonie », « retire un accessoire » ;
- le tirage de direction a donné une alternative sans lien avec les références ;
- sans génération d'image, aucune image n'a fixé l'ambition avant le code.

Ce qui relevait de l'exécution : références non regardées, pas de détourés, pas de stack, esquisses au lieu d'un rendu final, `overdrive`/`animate` non utilisés.

Apport positif en V2 : « proposer 2-3 directions avant de construire » (`overdrive`), contexte produit, détecteur de poncifs, exigence de revue.

**Règle :** sur une vitrine aux références très animées, entrer par `overdrive`/`animate` ; « un moment orchestré » = un par chapitre ; « le brief gagne », sauf conflit avec l'ambition, à faire trancher.

## 4. Organisation

- Agents fork pour construire en parallèle ; leur transmettre les assets ajoutés après coup.
- Relecteur = agent neuf, modèle le plus fort, brief autonome, ne modifie rien.
- Rapport renvoyé au constructeur, puis re-vérification par le chef de projet.
- Agent arrêté par une limite d'API : il se reprend par un message, son travail est conservé.
- Un serveur local unique ; si une capture échoue, vérifier le serveur.
- Outils de capture rangés dans le projet, pas en dossier temporaire.

## 5. Pièges techniques

| Symptôme | Cause | Correction |
|---|---|---|
| Fonds déclenchés au mauvais moment | Épingle créée en asynchrone, positions décalées | Épingles synchrones dans l'ordre de la page, `ScrollTrigger.sort()` + `refresh()` |
| Fond sombre en haut de page, texte invisible | Chapitre actif par plage (`isActive`) | Dernier chapitre dont le début est franchi, défaut clair |
| Objet qui saute au premier mouvement de souris | `translateX(-50%)` CSS écrasé par `quickTo("x")` | `gsap.set(el, { xPercent: -50 })` |
| Rotations `quickTo` inertes | Alias `rotate`, `rotateX` | `rotation`, `rotationX`, `rotationY` |
| Éléments qui perdent leur position CSS | GSAP écrit `translate/rotate: none` | `clearProps` ou pilotage par classe |
| Image hors de son cadre | `height: 100%` dans une grille aux rangées `auto` | Cadre relatif, image `absolute; inset: 0; object-fit: contain` |
| Liens du menu inertes | `lenis.stop()` bloque `scrollTo` | Fermer le menu, `scrollTo(c, { force: true })` |
| Lignes mal coupées | SplitText avant les polices | `document.fonts.ready.then(...)` |
| Mot coupé en deux | SplitText `chars` seul | `words,chars` + `.mot { white-space: nowrap }` |
| Physique en double, active hors écran | `Runner.run` appelé deux fois | Un seul `run`, puis `runner.enabled = visible` |
| Débordement horizontal mobile | Objets flottants hors de la scène | `html { overflow-x: clip }`, scènes en `overflow: clip` |
| Focus clavier qui casse un défilement horizontal | Conteneur `overflow: hidden` défilé par le navigateur | `overflow: clip` + défilement de page sur `focusin` |
| Paragraphe muet pour lecteurs d'écran | `aria-label` de SplitText sur un `<p>` | `aria: "none"` |
| Survol bloqué sur tactile | `:hover` après un appui | Survols dans `@media (hover: hover)` |
| Détouré taché (anse, plastique) | Matière transparente confondue avec le fond | Recadrer ou écarter |
| Logo troué ou taché | Contre-formes sombres traitées comme fond, ou l'inverse | Comparer sur fond clair et foncé, garder le plus fidèle |
| Nœud CSS « haricots » | Formes rondes approximatives | SVG net avec dégradé satiné |
| Capture qui expire | WebGL logiciel | Timeout capturé ; options SwiftShader seulement pour WebGL |

## 6. Contenu

- Ne rien inventer (lieu de fabrication, labels, avis, délais) ; sinon, formuler sans l'affirmation.
- Photo qui ne montre pas l'offre exacte : « photo d'ambiance ».
- Panier non branché : le dire, proposer l'alternative réelle (message pré-rempli que le client envoie).
- Notes internes hors du texte public.

## 7. À faire mieux

- Une image de référence (comp) avant de coder quand c'est possible.
- Safari et vrai téléphone testés systématiquement.
- Politique de mouvement réduit décidée au cadrage.
- Shooting pensé pour le mouvement : produit seul, sans puis avec nappage, coupe, objet isolé, chaque box exacte.
