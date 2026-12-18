---
name: vitrine-premium
description: "Méthode pour produire dès la V1 un site vitrine ou une landing de marque premium et très animé : références étudiées en vrai, kit d'assets détourés, directions de mouvement, stack GSAP/Lenis, revue indépendante, audit responsive, scripts fournis. Manuel : /vitrine-premium."
disable-model-invocation: true
---

# Vitrine premium

Une V1 « propre » de site de marque est presque toujours jugée fade. Les références qui plaisent tiennent sur quatre choses : **objets détourés**, **stack d'animation pro**, **un moment signature par chapitre**, **vérification en mouvement**. Le pourquoi : `references/lecons.md`.

**Principe :** construire à partir de ce que font les meilleurs sites, pas de règles écrites sur eux. Si une contrainte du brief contredit l'ambition des références, faire trancher le client avant de coder.

## Déroulé

**0. Cadrer.** Vérifier ce qui est fourni (identité, logo, photos, contenus) ; demander ce qui manque, ne rien inventer. Puis une question groupée : fidélité (pour une vitrine, « maquette » = rendu final animé) ; intensité du mouvement ; politique `prefers-reduced-motion` ; stack finale ; ce qui doit rester honnête (panier absent, prix à valider). Signaler tout frein du brief qui contredit les références.

**1. Étudier les références en vrai** (~10 min/site) : `scripts/sonder_reference.mjs` (intro, souris, paliers, stack). Noter l'entrée, ce qui suit la souris, ce qui est lié au scroll, les changements de fond, le moment signature. Copier le niveau et la technique, jamais le contenu.

**2. Kit de matériaux, avant le design** (le plafond créatif vient des assets) :
- détourés : `detourer.py`, contrôlés sur fond de marque avec `planche.py` (transparents et éléments fins = fragiles) ;
- logo transparent : `logo_transparent.py`, contrôlé sur crème, couleur principale et couleur du contour ;
- fragments réels : `fragments.py` ; tranches pour vue éclatée : `tranches.py` ;
- palette mesurée : `couleurs_logo.py` ; versions légères (640 px, logo ~400 px).

**3. Proposer 2-3 directions de mouvement** reliées à des qualités de références et à un objet de la marque, avec compromis ; faire choisir (Impeccable `overdrive`). Gabarits : `references/directions.md`.

**4. Contrat de mouvement**, une ligne par chapitre (fond, moment signature, déclencheur, état final, mobile) :
- un moment signature par chapitre, tiré d'un objet de marque ;
- intro ≤ 2 s, passable, une fois par session ;
- héros vivant (détourés qui flottent et suivent la souris en profondeur), en pause hors écran ;
- fond qui alterne par chapitre (jamais deux voisins identiques) ;
- au moins une scène épinglée réversible ; une fin jouable ;
- curseur custom (pointeur fin), boutons magnétiques, cartes 3D, View Transitions.

**5. Construire** avec `references/stack-motion.md` (lire les pièges avant de coder). Plusieurs directions : un agent fork par direction, assets partagés en lecture seule, nouveaux assets transmis par message. Briefs : `references/revue.md`. Textes via **humanizer** ; rien d'inventé (lieux, labels, avis, délais).

**6. Vérifier en mouvement**, puis revue indépendante :
- `captures.mjs` (instants et positions), `paliers.mjs` (toute la page), `audit_responsive.mjs` (320 → 1920), `mouvement.mjs` (la page bouge-t-elle) ;
- regarder les planches à 320, 768, 1024, 1440 (l'audit ne voit pas un texte de la couleur du fond) ;
- un relecteur neuf (modèle le plus fort) par site, brief dans `references/revue.md` ; renvoyer son rapport au constructeur ; re-vérifier.

**7. Livrer** : page d'accueil des maquettes avec aperçus, ce qui est vérifié ou non (Safari, vrai téléphone, zoom 200 %). Consigner les décisions client en mémoire et les nouvelles leçons dans `lecons.md`.

## Priorité entre skills

1. Les instructions de l'utilisateur.
2. Ce skill fixe l'ambition et l'intensité du mouvement de la vitrine.
3. **Impeccable** sert d'outil (contexte, `overdrive`/`animate`, détecteur, critique) ; ses règles de sobriété ne s'appliquent pas ici. « Un seul moment orchestré » = un moment fort par chapitre ; « le brief gagne » = sauf conflit avec l'ambition, à faire trancher.
4. **frontend-design** : garde-fou contre les poncifs, pas contre l'intensité demandée.
5. Alertes du détecteur Impeccable : avertissements ; un choix imposé par la marque ou l'utilisateur est gardé et noté.

**humanizer** sur tous les textes visibles.

## Scripts

Prérequis : Python (Pillow, numpy, scipy, `rembg[cpu]`), Node + `playwright` (`npm i playwright && npx playwright install chromium`), serveur local (`python -m http.server 8765`). Usage en tête de chaque fichier.

| Script | Rôle |
|---|---|
| `sonder_reference.mjs` | Intro, souris, paliers et stack d'un site de référence |
| `detourer.py` | Détourage rembg + WebP + version 640 px |
| `logo_transparent.py` | Retire un fond plein d'un logo, planche de contrôle |
| `couleurs_logo.py` | Couleurs dominantes mesurées |
| `fragments.py` | Fragments irréguliers tirés de la vraie texture |
| `tranches.py` | Tranches courbes d'un objet empilé + JSON |
| `captures.mjs` | Captures à des instants et positions de scroll |
| `paliers.mjs` | Toute la page par paliers |
| `audit_responsive.mjs` | Débordements, texte hors écran, erreurs, 7 largeurs |
| `mouvement.mjs` | La page bouge-t-elle, stack active |
| `planche.py` | Planche contact, ou grille de repérage (`--grille`) |
