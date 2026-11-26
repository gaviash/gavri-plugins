Tu es directeur technique d'animation. Réponds en français. Revue indépendante, purement TECHNIQUE (pas le script, pas l'humour, pas les faits).

Deux shorts verticaux sur le même sujet, dans un style graphique très proche :
- NOTRE film : /home/gavriel/ice-short/final.mp4 (1080x1920, 30 fps, 67,9 s)
- RÉFÉRENCE : /home/gavriel/ice-short/compare/ref/ref.mp4 (1440x2560, 30 fps, 66,5 s), fait par un autre créateur

Notre source : /home/gavriel/remotion-shorts/src/videos/ice/ (three.js + Remotion, personnages 2D en cartes dans un monde 3D, post-traitement encre/toon) ; audio : /home/gavriel/ice-short/audio/ice_audio.py ; skill : /home/gavriel/.claude/skills/cartoon-3d-short/.

Travail :
1. Regarde vraiment les deux films. ffmpeg et ffprobe sont dans /home/linuxbrew/.linuxbrew/bin. Extrais des images dans /home/gavriel/ice-short/compare/codex_work/ (échantillonnage 1 image/s, PLUS des suites d'images consécutives à 30 fps sur au moins 6 moments de chaque film pour juger le mouvement réel, PLUS quelques images en pleine résolution pour juger matières, traits et lumière). Mesure ce qui se mesure (durée de plan, mouvement, saturation, contraste, netteté, grain...).
2. Liste TOUTES les différences techniques, catégorie par catégorie :
   rendu et résolution ; éclairage ; ombres (portées, dynamiques, projetées sur décor, patterns de lumière) ; matières et textures ; encrage ; couleurs et étalonnage ; post-traitement (flou, bloom, vignette, grain, aberration) ; caméra (mouvements, focales, profondeur de champ, axes) ; montage (rythme, transitions) ; animation des personnages (poses, anticipation, squash and stretch, marche, cycle d'attente, regard, bouche, expressions) ; animation d'objets et effets (fumée, particules, eau, chaleur, fonte) ; décors (densité, profondeur, plans, variété, foule, accessoires) ; design des personnages et variété ; sous-titres ; infographie et diagrammes ; son si tu peux l'analyser (musique, SFX, voix, mix).
3. Pour chaque différence : horodatages précis dans les deux films, ce qui manque chez nous, gravité (bloquant, fort, moyen, faible), et une piste concrète réalisable dans NOTRE code (fichier et méthode), avec une estimation de l'effort. Si nous sommes meilleurs sur un point, dis-le aussi. Distingue ce que tu as observé de ce que tu supposes.
4. Termine par le classement des 10 changements qui rapportent le plus de qualité visible pour le moindre effort, et donne ton hypothèse sur le logiciel de fabrication de la référence avec les indices.

Contraintes : ne modifie aucun fichier du projet ni du skill. N'écris que dans /home/gavriel/ice-short/compare/. Ne publie et n'envoie rien. Ne copie pas ses plans : on veut comprendre sa technique. Écris ton rapport complet dans /home/gavriel/ice-short/compare/codex_tech.md.
