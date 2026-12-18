# Directions de mouvement : comment les trouver et les présenter

## Méthode

1. Pour chaque référence, isoler **une qualité transférable** (ex. « le produit réagit à la souris », « le décor change de valeur à chaque chapitre », « le défilement révèle la matière par des masques », « tout bouge en rythme, comme une affiche »).
2. Lister les **objets de la marque** qui peuvent porter un mouvement : packaging (ruban, boîte, étiquette, fenêtre, sachet), produit (pile, coupe, coulée, miettes, vapeur), geste (tremper, croquer, verser, ouvrir), univers (jours, lieux, saisons, signature manuscrite).
3. Croiser : chaque direction = 1 à 2 qualités de références + 1 objet de marque comme fil rouge + une palette d'intensité.
4. Présenter 2 ou 3 directions **contrastées** (par exemple joueur / pop / cinématographique), chacune avec : l'intro, ce qui vit dans le héros, la scène épinglée, la fin, le niveau technique (CSS, GSAP, WebGL), le coût mobile, le risque.
5. Faire choisir avec l'outil de question structurée (aperçu ASCII court par option). Accepter « les trois » : construction en parallèle.

## Gabarit d'option

```
Nom — une phrase qui dit ce que ressent le visiteur.
Intro : … (≤ 2 s, passable)
Héros : … (ce qui suit la souris, ce qui flotte)
Scène épinglée : … (réversible au scroll)
Rythme : fonds par chapitre … ; bandes / typographie …
Fin : … (jouable)
Technique : GSAP + … ; coût mobile … ; risque …
```

## Catalogue de moments signature (à adapter, jamais à copier)

| Objet de marque | Moment | Technique |
|---|---|---|
| Ruban, nœud | Le site arrive emballé, le nœud se défait | SVG satiné + timeline, papier en `clip-path` |
| Pile, empilement | Vue éclatée au scroll, annotations | Tranches détourées, épingle + scrub |
| Biscuit, tablette | Fissure puis cassure, éclats | `polyline` + `clip-path: polygon` |
| Boîte à fenêtre | La caméra traverse la fenêtre | `clip-path: path()` qui grandit |
| Coulée, sauce | Le liquide coule au scroll | masque vertical en scrub ou shader WebGL |
| Matière | La surface fond sous la souris | Flowmap OGL (WebGL) avec repli image |
| Jours, horaires | Cartons de mots, bande-calendrier | SplitText + cartons plein écran |
| Étiquette, sticker | Coin qui se décolle, carte recto-verso | `clip-path` + rabat, 3D `rotateY` |
| Produit iconique | Curseur-produit qui se fait croquer | curseur custom + `mask` de morsure |
| Assortiment | Pièces qui tombent dans la boîte | pastilles en `bounce.out`, ou Matter.js |
| Fin de page | Tas de produits à attraper | Matter.js + détourés |

## Rappels

- L'originalité qui ignore l'énergie des références est perçue comme hors sujet.
- Le moment signature doit raconter quelque chose de vrai sur le produit (le démonter, l'ouvrir, le goûter), pas seulement décorer.
- Un fond qui change par chapitre donne plus de rythme que n'importe quel effet isolé.
