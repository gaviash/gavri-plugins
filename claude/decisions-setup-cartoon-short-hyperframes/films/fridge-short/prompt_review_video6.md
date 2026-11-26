Commence par relire le skill ~/.claude/skills/cartoon-3d-short/SKILL.md, puis references/DENSITY.md (« Review », « Light and shadow ») et references/STAGING.md (« Contacts »).

Round 5. Fichier revu : ~/remotion-shorts/out/fridge/anim6_voice.mp4 (animatic 540x960, 30 i/s, voix, sans sons ni sous-titres). Ta revue précédente : ~/claude-server/fridge-short/mistakes_round_4.md (sur anim5).
Appliqué depuis :
- #30 : point de contact C abaissé à hauteur de poitrine sur le frigo debout (local y 1.1), qui monte vers l'extrémité quand il bascule (y 1.76).
- #10 : héros décalé à gauche (x -0.58) pour dégager sa main du torse.
- #25 : regard de côté atteint avant f1436, caméra décalée hors du montant bleu, cordon épais qui descend de la prise au sol puis file au compresseur, et impulsion qui suit ce trajet.
- #35 : herbe moins saturée et plus sombre, brins clairs calmés, toit terre cuite moins saturé.
- #36 : arbre déplacé vers le bord, petits amas espacés, ombre ajourée.

Extrais toi-même les images dans ~/claude-server/fridge-short/review_v6/ : 30 i/s sur f640-670, f1420-1470, f1625-1690, et 5 i/s sur f1735-1951. Contrôle rapidement à 5 i/s le reste du film pour les régressions.
Pour chaque défaut ouvert du round 4 : corrigé, partiellement corrigé ou non corrigé (avec la frame). Signale les nouveaux défauts. Écris ~/claude-server/fridge-short/mistakes_round_5.md, court, au même format. Termine par une recommandation nette : l'image peut-elle être verrouillée pour passer au son et au rendu final, oui ou non, et sinon ce qui bloque.
Interdit : ne modifie aucun fichier de code, de voix, de script ni de vidéo. N'écris que dans review_v6/ et mistakes_round_5.md. Ne lance aucun rendu Remotion.
