Lis d'abord le skill /home/gavriel/.claude/skills/cartoon-3d-short/SKILL.md, puis references/STAGING.md et references/DENSITY.md (lecture seule).

Revue vidéo approfondie de l'ANIMATIC (rendu 540x960, sans sous-titres ni bruitages ni musique, voix seule) d'un short vertical cartoon d'environ 73 s : histoire vraie du Fram de Nansen. Lis SCRIPT.md (faits, script v7, découpage "Shot plan v2" ; il a depuis 23 plans : Madère est découpé en plan large / insert carte / réaction) et lines.tsv. La vidéo est review/anim.mp4. Regarde les planches review/sheet_XX.jpg (5 images par seconde, le temps est écrit sur chaque image). Ouvre-les réellement comme images. Le code est dans ~/remotion-shorts/src/videos/fram/ (story.ts caméras et plans, cast.ts personnages et effets, world.ts décor, framfx.ts dessins des inserts) si tu veux vérifier une cause.

Ne modifie aucun fichier. Français, direct, sans compliments. Le texte et la voix sont validés : ne propose aucun changement de voix off. Priorités : un hook visuel clair dès la première image, la clarté de l'histoire, le dynamisme (règles DENSITY.md), la lisibilité à la taille d'un téléphone.

Pour chaque problème : temps, plan, correction la plus petite (dis si c'est caméra, décor, personnage, effet ou dessin). Réponds à :
1. La première seconde montre-t-elle clairement « un bateau qui entre volontairement dans la glace » ?
2. Chaque phrase a-t-elle son image au bon moment ? Liste les décalages voix/image.
3. Plans illisibles à la taille d'un téléphone : sujet coupé, trop petit, occlusion (objets entre l'objectif et le sujet), flou excessif.
4. Moments statiques ou trop longs, actions mal enchaînées (préparation, contact, résultat, réaction), plans qui ne révèlent rien.
5. Erreurs : pop, saut, objet qui flotte, intersection, élément historiquement faux.
6. L'explication scientifique (coupe + savon) est-elle juste et lisible ?
7. Les 10 corrections les plus utiles, classées, avec une note globale /10.
Dis ce que tu n'as pas pu vérifier.
