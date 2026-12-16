> Modèle tiré du spot Au Bon Étudiant (décembre 2026). Remplacer le contexte, les chemins et les temps avant usage.

Tu fais une veille motion design pour un futur spot publicitaire (visuel, sans voix off) de l'application étudiante « Au Bon Étudiant ». La référence de style est le studio français 1600.agency (chaîne YouTube @1600.agency).

Ta tâche : va regarder toi-même chacune des vidéos listées ci-dessous, en entier, image ET son. Utilise les moyens que tu veux (les fichiers locaux sont dans videos/, les liens YouTube sont donnés ; ffmpeg, whisper-cli avec le modèle ~/.cache/hyperframes/whisper/models/ggml-small.bin, et ta propre vision sur des images extraites sont disponibles). Regarde dense : au moins 4 à 8 images par seconde sur les transitions, sinon tu rates le motion.

Pour CHAQUE vidéo, écris dans le fichier de sortie indiqué :
1. Fiche : marque, durée, format, voix off oui/non, langue, palette, typographies.
2. Transcription complète : voix off ET tous les textes à l'écran, horodatés.
3. Découpage plan par plan horodaté (au dixième de seconde si possible) : ce qu'on voit, ce qui bouge, comment on passe au plan suivant (type de transition, durée, easing ressenti).
4. Le fil rouge : quelle idée, quel personnage ou quel objet relie toute la vidéo, comment le problème est posé, comment le produit arrive, comment ça finit.
5. La manière d'écrire : longueur des phrases, rythme, procédés (questions, « Mais… », « Résultat ? », listes à cocher, chutes, jeux de mots), comment les fonctionnalités sont présentées.
6. Le motion design : comment les écrans d'app / téléphones sont mis en scène (cadrage, rotation 3D, zoom dans l'UI, curseur ou doigt, éléments qui sortent de l'écran), typographie cinétique, flous de mouvement, aplats de couleur plein écran, cadence (nombre de changements par seconde), son (musique, bruitages, calage sur l'image).
7. Ce qui rend la vidéo « polish » et ce qui pourrait être faible.

Écris en français, précis et factuel, sans enjoliver. Ne modifie aucun fichier en dehors du dossier astra/ et ne supprime rien.
