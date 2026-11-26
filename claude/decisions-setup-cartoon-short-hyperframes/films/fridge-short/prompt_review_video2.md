Commence par lire le skill ~/.claude/skills/cartoon-3d-short/SKILL.md, puis references/DENSITY.md (en particulier « Review », « Action », « Effects »), references/STAGING.md (« Comedy and acting », « Contacts »).

Film : « He Heated His Kitchen With an Open Fridge ». Fichier revu : ~/remotion-shorts/out/fridge/anim2_voice.mp4 (animatic à l'échelle 0.5, 540x960, 30 i/s, voix incluse, ni sons ni sous-titres pour l'instant). alive.py : PASS (0,4 % mort, 1,3 % quasi immobile).
Contexte : tu as déjà revu le code et les planches fixes (ta revue : ~/claude-server/fridge-short/codex_review_code1.md). Mots et frames : ~/claude-server/fridge-short/words_index.txt. Plans : DEFS dans ~/remotion-shorts/src/videos/fridge/story.ts. Plan détaillé : PLAN.md et codex_plan.md.

Extrais toi-même les images dans ~/claude-server/fridge-short/review_v2/ : 5 i/s sur tout le film, et 30 i/s autour des moments clés (chaque mot fort, chaque début de plan, et les gestes à contact : plan 3 prise de porte, plans 9-11 pied/beurre, plan 12 coupe grille→réaction, plan 16 balai, plan 19 fiche→claquement→course→poussée→fenêtre, plan 20 main→scotch). Regarde vraiment les images. Ne te fie à aucune explication de défaut avant d'avoir regardé.

Gavri veut avant tout : que chaque plan soit bien visible pour le spectateur au téléphone, et un maximum de dynamisme (effets visuels sur les mots forts, objets qui brillent, personnage vivant qui change de pose, préparation-contact-réaction).

Donne trois verdicts séparés :
1. Technique : sauts, contacts (main-objet, pieds), synchronisation des effets avec les mots, raccords et fondus.
2. Lisibilité : au téléphone et sans la voix, un spectateur peut-il dire à chaque temps ce qui se passe, à qui, et pourquoi ? Liste chaque tenue de plus de 0,5 s et ce que le spectateur y regarde.
3. Proximité avec le style de référence (règles du skill) : image jamais figée, mot fort → effet, jeu, lumière, caméra.

Puis écris ~/claude-server/fridge-short/mistakes_round_1.md selon ~/.claude/skills/cartoon-3d-short/templates/mistakes_round_template.md : une ligne par défaut, timecode, plan, ce que voit le spectateur, gravité, le plus petit correctif (fichier, valeurs). Dis ce que tu n'as pas pu vérifier.
Interdit : ne modifie aucun fichier de code, de voix, de script ni de vidéo. N'écris que dans review_v2/ et mistakes_round_1.md. Ne lance aucun rendu Remotion.
