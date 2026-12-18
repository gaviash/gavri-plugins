# Briefs d'agents : construction parallèle et revue indépendante

## A. Brief d'un agent constructeur (fork, hérite du contexte)

Contenu minimal :
- **Rôle et périmètre** : « Tu construis la direction X en maquette finale animée. Ne modifie rien hors de `<dossier>/`. Ne délègue pas, ne lance pas de revue. »
- **Ressources** : chemins relatifs des bibliothèques (`vendor/`), des détourés et de leurs versions légères, du logo transparent (et où il est interdit), des fragments, des données produit, des polices, du serveur local, des scripts de capture.
- **Concept validé** : intro, héros, scènes, fin, palette par chapitre, typographie.
- **Exigences** : niveau des références nommées, stack, textes humanisés et vrais (liste de ce qui est confirmé), accessibilité de base, mobile, aucune erreur console, politique de mouvement réduit.
- **Vérification attendue** : captures à 1440 et 390 au minimum, premier écran + pleine page + captures en cours d'animation, corriger et recommencer.
- **Format de retour** : fichiers, ce qui est animé scène par scène, limites connues.

Pendant la construction, transmettre par message tout asset ajouté après le lancement.

## B. Brief d'un relecteur indépendant (agent neuf, modèle le plus fort)

```
Tu es directeur artistique et lead front-end senior. Fais une revue critique et exigeante
d'une maquette de site animé, puis rends un rapport priorisé. NE MODIFIE AUCUN FICHIER.

Contexte : <marque, offre, canaux, ce qui n'existe pas encore>. Palette : <HEX>. Typo : <…>.
Ton : <…>. Le client trouvait la version précédente <…> ; il veut <…>, au niveau de
<références avec ce qu'il aime chez chacune>.
Direction de cette maquette : <scènes>.

Site : <URL locale> (fichiers : <chemin>). Outils de capture : <chemin playwright, conseils :
défiler par petits pas, attendre ~1 s, bouger la souris, contexte neuf pour l'intro,
options WebGL logiciel si besoin>. Tu peux visiter les références pour comparer.

Vérifie, captures à l'appui (chemins des PNG dans le rapport) :
1. Impact et DA : au niveau des références ? composition, rythme, typo, palette, règles du logo.
2. Animations : intro, entrées, souris, scènes épinglées (début/milieu/fin), transitions,
   survols ; saccades, sauts, chevauchements, états intermédiaires cassés, texte invisible.
3. Bugs à 1440, 1280, 390 : débordements, textes coupés, erreurs console.
4. Contenu : naturel (pas de tournures IA), rien d'inventé (comparer à <source>), ton.
5. Accessibilité : évitement, focus, clavier dans les composants animés, mouvement réduit, contraste.
6. Performance perçue : animations permanentes, poids des images, WebGL.

Rapport : (a) verdict en 3 lignes ; (b) Bloquant / Important / Finition, chacun avec
où, quoi, pourquoi, correction précise (fichier, sélecteur, valeur) ; (c) 3 à 5 idées
concrètes pour rendre le site plus spectaculaire dans cette direction. Sois concret et sévère.
```

## C. Boucle

1. Relecture → 2. rapport renvoyé à l'agent constructeur avec les points à corriger (et les nouveaux assets) → 3. re-vérification par le chef de projet (captures, audit responsive) → 4. si un problème visuel est signalé par le client (capture d'écran), mesurer d'abord dans le navigateur (tailles calculées), corriger la cause, vérifier les composants qui partagent la même règle.
