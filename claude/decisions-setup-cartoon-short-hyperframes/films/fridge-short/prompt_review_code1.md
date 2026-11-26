Commence par lire le skill ~/.claude/skills/cartoon-3d-short/SKILL.md, puis references/DENSITY.md et references/STAGING.md (sections Action, Characters, Camera and editing, Effects, Comedy and acting).

Contexte : court métrage cartoon « He Heated His Kitchen With an Open Fridge ». Code Remotion + three.js dans ~/remotion-shorts/src/videos/fridge/ :
- story.ts : plans (SHOTS depuis DEFS, chaque plan démarre sur un mot de words.ts), caméras `cams()` (rv, chain, card, pz = punch zoom), KICKS, DOF, localsAt.
- cast.ts : `stage()` = acting du héros (cartes 2D) et effets par plan (case 1 à 22). Helpers : hero, burst (gerbe), glint (scintillement), mark (« ! » ou « ? »), mist, flakes, steam, sweat, heatRise.
- world.ts `posProps` : portes des frigos, chaleur de la grille, beurre, frigo 2 (en miroir dans la cuisine), poussée vers la fenêtre (plan 19), mur du fond masqué au plan 17 (vue en coupe).
- kitchen.ts : décor (pièce x -3..3, mur du fond z -2.4, fenêtre x 0.6..2.3, frigo 1 en x -1.2 z -1.5, frigo 2 en x 0.4 z -0.95, maison voisine et sa clim à droite dehors en x 3.4+).
- Bridge.tsx : overlays écran (cadre de four sur OVEN, vignettes colorées sur les mots forts).
Plan et revue précédente : ~/claude-server/fridge-short/PLAN.md et codex_plan.md. Mots et frames : ~/claude-server/fridge-short/voice/words_index.txt (index, frame à 30 i/s, mot).
Images fixes récentes (échelle 0.5) : ~/remotion-shorts/out/fridge/s2/sheet*.jpg (le numéro en jaune = frame), s3/sheet*.jpg, s4/sheet.jpg. Certaines ont déjà été corrigées depuis (plans 3, 4, 16, 17).

Ta mission : une revue AVANT rendu, centrée sur la LISIBILITÉ pour le spectateur au téléphone (Gavri : « vérifie bien que tous les plans sont bien visibles pour le spectateur ») et le DYNAMISME (effets sur chaque mot fort, objets qui brillent, personnage vivant qui change de pose ~toutes les 2 s, préparation-contact-réaction).
Pour chacun des plans 2 à 22 :
1. En lisant les positions caméra/acteur/effets dans le code, dis si le sujet, l'action et la réaction sont dans le cadre et lisibles (pas masqués par une porte, un meuble, la brume, un effet ; héros ni coupé ni minuscule). Calcule si besoin (fov vertical en degrés, format 9:16).
2. Mots forts sans effet, poses figées trop longues, gags qui ne se lisent pas.
3. Le correctif le plus petit possible, précis (fichier, ligne, nouvelles valeurs).
Classe les problèmes par gravité. Écris ta revue en français dans ~/claude-server/fridge-short/codex_review_code1.md.

Interdit : ne modifie AUCUN fichier de code, de voix, de script ni d'image. N'écris que codex_review_code1.md. Ne lance pas de rendu Remotion (un rendu tourne déjà).
