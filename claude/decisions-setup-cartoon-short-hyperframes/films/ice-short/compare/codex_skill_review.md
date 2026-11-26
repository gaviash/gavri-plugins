# Revue du skill cartoon-3d-short

## 1. Test d’application — lecture du skill seul

Plan fixé avant lecture de `BILAN.md` et `codex_tech.md`. Mode « Imagine you're… » : fiction annoncée, sans prétendre reconstituer les actes ou paroles du véritable escroc. Voix et sous-titres en anglais, conformément au skill ; échanges et rapport en français. Durées indicatives, à caler sur la voix.

| Temps | Plan et action lisible | Voix proposée |
|---|---|---|
| 0–2,4 s | Ensemble : tour entière, vendeur au premier plan ; il ouvre les bras vers elle. Rue ocre, feuillage vert, silhouettes plus discrètes en profondeur. | “Imagine selling the Eiffel Tower.” |
| 2,4–4,4 s | Plan moyen du vendeur : sourire assuré, puis regard furtif vers la tour. | “It isn't yours.” |
| 4,4–6,8 s | Salon d’hôtel bordeaux et crème, vue oblique : il tire une chaise pour un acheteur portant une sacoche. Le regard précède le geste. | “You invite a scrap dealer.” |
| 6,8–8,4 s | Insert : main déposant une lettre à en-tête inventé ; contact, petit rebond du papier, doigt sur le sceau. Aucun texte explicatif à déchiffrer. | “You pretend the city sent you.” |
| 8,4–10,2 s | Gros plan acheteur : yeux vers la lettre, puis sourire intéressé ; le vendeur attend hors champ. | Silence de reconnaissance, bruit du papier. |
| 10,2–12,8 s | Ensemble sous la tour : vendeur guidant l’acheteur, passants à différentes profondeurs ; diagonales de la structure, pavés et ombres. | “First, a private tour.” |
| 12,8–14,4 s | Insert oblique d’un assemblage métallique : l’acheteur touche une poutre ; son regard suit la hauteur. Pas de chiffre ni diagramme superflu. | “Metal. Everywhere.” |
| 14,4–17,2 s | Retour au salon, autre angle, plan moyen : vendeur glissant son offre vers l’acheteur, puis immobilisant la main pour laisser lire le geste. | “Then, your price.” |
| 17,2–20 s | Rapproché à deux : l’acheteur ouvre sa sacoche ; regard du vendeur vers l’argent, puis sourire contenu. Coupe après la réaction. | “He reaches for his money.” |

**Résultat :** neuf cadrages, moyenne 2,22 s, maximum 2,8 s. Coupes franches ; trois espaces/aspects sur cet extrait, sans inventer cinq lieux pour remplir un quota. Le vendeur, son absence de propriété et sa méthode sont compris avant 9 s. La suite garderait la conséquence et le véritable retournement.

**Règles utiles :** prémisse explicite (`STAGING:16–21`), objectif humain (`8`), préparation/contact/résultat/réaction (`82–87`), échelles variées (`DENSITY:25–27`), profondeur et couleurs par objets (`40–44`), gestes en images de sortie (`33`), coupes franches (`63`). Les décors restent riches sans concurrencer les mains, les regards et la lettre.

**Règles floues :** « framing » signifie-t-il nouveau plan ou déplacement dans le même plan (`DENSITY:19`) ? « Key nouns » inclut-il un nom abstrait ou déjà visible (`23`) ? Les cinq lieux/aspects et huit secondes de couleur concernent-ils un décor, une palette ou le fond réellement visible (`28`) ? Les durées gestuelles fixes (`33`) s’accordent mal avec les gestes dirigés par leur sens (`STAGING:86`).

**Lisibilité :** aucune règle ne m’a obligé à la sacrifier, car `DENSITY:5` lui donne priorité. Appliquer littéralement le changement de pose toutes les deux secondes, le fond renouvelé après huit secondes et une image sur chaque nom détournerait pourtant de la lettre ou du paiement. J’ai gardé une attente lisible et le retour au même salon ; un clignement ne justifie pas à lui seul un plan trop long.

## 2. Revue croisée — constats par importance

Le skill reprend déjà les principales leçons des bilans : angles obliques, gestes, figurants, variété des matières, ombres, fonte irrégulière, continuité des icônes et grands graphiques contrastés. Le problème restant est surtout leur formulation. Ci-dessous, 20 constats ; remplacements exacts en anglais, sans application aux sources. Catégories : **a** contradiction, **b** omission générale, **c** recette Tudor devenue universelle, **d** preuve insuffisante, **e** allègement.

**1. Le détecteur compte des ruptures d’image, pas les plans vérifiés — a, d.** Exécution réelle : 16 « shots » chez nous, 38 dans la référence ; relevé vérifié : 21 et 36 (`codex_tech:96–104`). Les chiffres de `DENSITY` sont reproductibles, mais leur nom induit en erreur : effets et éclairage créent des candidats, certains recadrages passent sous le seuil.

Remplacer dans `templates/scripts/density_check.py`, lignes 27–28 :
```python
    ("Mean detected-event interval (s)", shots.mean(), "<=", 2.5),
    ("Longest detected-event interval (s)", shots.max(), "<=", 5.0),
```
Ligne 38 :
```python
print(f"{len(cuts)} scene-change candidates in {dur:.1f} s; longest candidate interval starts at {edges[longest]:.1f} s")
```
Dans `references/DENSITY.md`, remplacer les seuls libellés `Mean shot` / `Longest shot`, lignes 13–14, par `Mean detected-event interval` / `Longest detected-event interval`. Remplacer la ligne 9 par :
> Use `templates/scripts/density_check.py` for automatic indicators below. Their historical values include subtitles; remeasure both baselines without them. Confirm framing changes visually: the Tudor comparison found 21 versus 36 segments, averaging 3.23 versus 1.85 s; the longest were 9.03 versus 4.00 s. Automatic candidates are not verified cuts.

**2. Les sous-titres contaminent la mesure de mouvement — a, d.** Le script exige le film sous-titré, alors que `STAGING:112` et `SKILL:65` distinguent diagnostic sans texte et contrôle final. Le protocole comparatif masquait explicitement les sous-titres (`codex_tech:74`).

`templates/scripts/density_check.py:4`, remplacement :
```python
Run on the no-subtitle picture master. A FAIL is an inspection alert; confirm its cause visually. Do not add camera drift to pass. Compare references with the same subtitle mask or disclose caption contamination."""
```

`SKILL.md:202`, remplacement :
>     - Density: run `~/.local/share/cartoon-short-venv/bin/python ~/.claude/skills/cartoon-3d-short/templates/scripts/density_check.py video.mp4` on the no-subtitle master; review the captioned export separately.

`SKILL.md:201`, remplacement :
>     - QA: `python scripts/short_qa.py video.mp4 out/<name>/qa shots.json` checks black, white, frozen and pop frames, loudness and sheets. Use the no-subtitle master muxed with the mix; review captions on the final export separately.

**3. Les seuils deviennent une obligation de bouger — a, d.** `DENSITY:80` demande de corriger chaque seconde faible, même une attente utile ; `STAGING:112` autorise ces attentes. Le clignement-alibi de `DENSITY:19` ne résout pas un plan sans progression.

`references/DENSITY.md:19`, remplacement :
> Aim for about 30 to 40 distinct framing segments in a 65 s film, planned in the animatic. A segment begins at a cut or a distinct reframing, not at every zoom accent. Extend a hold when recognition, suspense or a diagram needs it; a blink alone does not justify dead time.

`references/DENSITY.md:80`, remplacement :
> Run `density_check.py` on the no-subtitle master, then have Codex review the whole film at 5 images per second and key events at source frame rate. Inspect every weak-motion alert: preserve purposeful holds and correct missing action or information. Review the captioned export for occlusion and timing. Numerical PASS/FAIL is diagnostic, not a quality verdict; camera drift alone is not a fix.

`SKILL.md:203`, remplacement :
>     - Inspect detector alerts, fix confirmed defects and record justified holds. Have Codex review the whole video at 5 images per second, with key events at source frame rate.

`templates/scripts/density_check.py:2–3`, remplacement :
```python
"""Report image-change indicators. Usage: density_check.py film.mp4
Thresholds are provisional alerts from one comparison, not validated quality limits (automatic mean event interval: reference 1.8 s, Tudor 4.2 s; still samples: 0 % and 13.8 %).
```

**4. L’ancienne palette freine encore la diversité — a.** L’interdiction « Never lemon » et les albedos obligatoirement sourds (`SKILL:215–217`) restent normatifs malgré les façades variées demandées dans `DENSITY:43`. C’est la règle ancienne la plus susceptible de recréer le film trop uniforme (`codex_tech:C1`).

`SKILL.md:215–217`, remplacement :
> - **Albedos:** the bridge's muted brick, cream, ochre and desaturated iron are examples for that setting. Choose distinct facade, shutter, roof, foliage and costume colours for the new story; keep the subject readable and the materials recognisable. Do not impose the bridge palette on every film.

**5. Cinq lieux et huit secondes de couleur : mauvais objectifs généraux — c.** `BILAN:35` critique vingt secondes dominées par le même jaune ; il ne démontre aucun seuil universel de huit secondes. Ces quotas forceraient des détours dans une histoire située dans une seule pièce.

`references/DENSITY.md:28`, remplacement :
> Vary the visual treatment as the story progresses through framing, depth, light, objects or location. Reuse a rich set when the story stays there. Reserve plain coloured stages for focused graphic beats; avoid long passages with no meaningful visual renewal.

**6. La densité de foule devient un nombre imposé — c.** Les six à huit personnes sont observées dans deux scènes publiques (`codex_tech:D2`), pas justifiées partout. Une foule ajoutée sans contrôle peut masquer le geste ou ralentir le rendu.

`references/DENSITY.md:42`, remplacement :
> Populate public places when people establish scale, activity or reactions. Reuse the cast system at varied depths, with distinct builds, outfits, skin tones and staggered blinks. Check occlusion, stable feet and render cost on a representative crowded shot.

**7. Changement de pose chronométré et réaction systématique : agitation et coupes redondantes — a, c.** Toutes les deux secondes, un acteur ne découvre pas forcément une information nouvelle. `STAGING:82–86` dirige déjà le geste par le sens ; les plages 4–6/6–10/8–12 viennent d’une correction particulière (`codex_tech:A2`).

`references/DENSITY.md:26`, remplacement :
> Vary shot scale to reveal new information. Show an important reaction at a readable scale, in the current shot or a closer cut.

Lignes 32–33, remplacement :
> - Give each visible actor a role in the beat: acting, observing or reacting. Change the main character's pose when intention or information changes; keep a readable hold when needed.
> - Time gestures in output frames: preparation, action, readable hold, recovery. At 30 fps, 4–6 / 6–10 / 8–12 frames are starting examples, not fixed durations. Stage gaze, head and pose according to what the character perceives; some expression swaps can hide behind a blink.

**8. La parallaxe métrique est une réparation locale devenue recette — a, c.** Les 0,4–1 m sont proposés pour deux plans Tudor (`codex_tech:K1`), sans connaître la taille des prochains décors. `STAGING:94–95` demande un mouvement motivé et calibré.

`references/DENSITY.md:62`, remplacement :
> Choose a hold or a motivated camera move. For lateral parallax, place objects at several depths and calibrate travel to the scene's scale; keep the action readable throughout and settle for a gesture or diagram.

`SKILL.md:243`, remplacement :
>   - Choose a hold, cut or move for the information being revealed; use `references/DENSITY.md` to check meaningful visual renewal.

**9. Les fondus et le flash hérités contredisent le nouveau montage — a, c.** `SKILL:163–164` prescrit fondu à chaque changement de lieu et flash après le hook ; `DENSITY:63` privilégie les coupes, mais impose à son tour une transition de six images non universelle (`codex_tech:E2–E3`).

`SKILL.md:163–164`, remplacement :
>    - `XFADE`: only for an intentional overlap or passage of time; otherwise use a hard cut.
>    - `FLASH_AT`: optional motivated flash, not a compulsory transition after the hook.

`references/DENSITY.md:63`, remplacement :
> - Prefer hard cuts when they renew information clearly. Use a dissolve for a meaningful relationship or passage of time; use a flash only when the beat earns it. Check that overlaps do not merge unrelated actions or hide contact.

**10. Tous les objets ne sont pas des blocs de glace ou du tissu — c.** Trois textures, bords ébréchés et plis sont des solutions de Tudor, pas des propriétés universelles des matériaux (`codex_tech:T1, T5–T6`). « Random » ne précise pas non plus le déterminisme nécessaire au rendu par images.

`references/DENSITY.md:48`, remplacement :
> - Break visible repetition with material-appropriate variation in shape, colour, wear or texture. Reuse seeded randomness so each copy stays identical across renders; do not round or chip objects whose design requires sharp edges.

Ligne 50, remplacement :
> - Give hero props the silhouette, thickness and surface detail that explain their material and use; add folds to fabric when visible. Keep intentional graphic cards flat.

**11. Omission : la transformation doit conserver ses attaches — b.** `DENSITY:36` garde les vitesses différentes et le contour irrégulier, mais oublie la base ancrée pendant la fonte et les points d’attache pendant le roulis (`codex_tech:T2, F7`). Le simple contact initial de `STAGING:84` ne couvre pas cette continuité.

`references/DENSITY.md:36`, remplacement :
> - Vary transformation timing and edges when the material calls for it. Change the silhouette rather than merely scaling the whole object; preserve ground contact and attachment points throughout deformation or motion.

**12. Omission : varier distance et champ de vision, pas seulement déplacer la caméra — b.** Le skill détaille les déplacements, mais ne reprend pas la leçon générale de `codex_tech:K5` sur la perspective.

`references/STAGING.md:95`, remplacement :
> - Vary camera distance and field of view together to choose perspective and subject presence. Calibrate travel, easing and shake to scene scale and the event. Reference speeds are examples; camera movement cannot replace a missing gesture or physical cause.

**13. Omission : la bouche participe au jeu sans lip-sync — b.** `codex_tech:A8` distingue explicitement variantes émotionnelles et animation phonétique. Le skill conserve regards, poses et clignements, sans cette distinction utile pour éviter des visages figés.

`references/STAGING.md:83`, remplacement :
> - Stage acting through gaze, head, shoulders, hands and weight shifts. Vary mouth shapes on emotional changes; off-screen narration does not require phoneme lip-sync. Expression swaps and blinks support the performance. Give observers distinct reactions according to what they perceive; constant crowd bouncing dilutes the important action.

**14. Une mesure spectrale ne prouve pas un son perçu — d.** « Sounded dull and mechanical on the spectrum » contredit `STAGING:113` et la limite explicite « sans écoute » (`BILAN:75`, `codex_tech:21`). La préférence pour une piste de production peut rester.

`SKILL.md:185`, remplacement :
>    - Music: use a real or generated track for production; `music()` is a scratch track. The Tudor score's narrow spectrum and rigid timing are measured warning signs, not a listening verdict. Try ElevenLabs Music, YouTube Audio Library or Suno Pro with current access and licence checks. Ask Gavri for a track or access if needed. Choose a sparse instrumental that leaves room for the voice and preserves the planned gag silences.

**15. « Nobody here can listen » fige une limite de session en vérité permanente — a, d, e.** `STAGING:113` dit correctement « when available ». Les divergences de transcription ne permettent pas davantage de certifier la diction.

`SKILL.md:124`, remplacement :
> - Check each take's words and timestamps against the script and an independent transcription, especially after long pauses; distinguish normal spelling variants from errors. Listen when available. Otherwise disclose that pronunciation, delivery and perceived balance remain unverified, and let Gavri judge the audio.

**16. La carte ne bat pas toujours la mise en scène — d.** Le bilan démontre l’avantage de notre trajet et de notre compteur dans ces passages, pas la supériorité générale des cartes (`codex_tech:G1, G4`).

`references/DENSITY.md:72`, remplacement :
> - Use clear maps and counters when route or numerical precision matters; use staged objects for scale, contact and physical change. Combine them when each adds information.

**17. Diagnostic de rendement, pas démonstration d’essais comparatifs — d.** « Our engine matched it » dépasse un moteur de référence inconnu ; « all gave little » laisse croire que résolution, cadence et moteur ont été testés. Le rapport établit surtout leur faible priorité (`codex_tech:9, 92, 325–327`).

`references/DENSITY.md:3`, remplacement :
> Read before the shot plan and final review. Gavri's standard (2026-11-05): many shots, purposeful action, varied colour and full sets. The Tudor comparison found that our renderer already supports the needed look; the larger gaps were staging, acting, materials and light. Take the techniques, never another film's shots or characters.

Ligne 76, remplacement :
> This comparison gives no priority to grain, chromatic aberration, 60 fps, higher resolution or a new engine. Spend first on shots, action, sets and light; reassess technical limits only when a visible defect demonstrates them.

**18. Le cadrage ancien impose encore taille et axe — a.** `SKILL:98` impose 35 %, 25 % et l’axe longitudinal ; `STAGING:91–93` choisit selon le contact, la silhouette et la comparaison. Un axe imposé peut précisément masquer cette comparaison ou ce contact.

`SKILL.md:98`, remplacement :
> - Vertical framing: make the decisive subject, gesture and contact readable at phone size. Remove empty sky or ground without losing scale or spatial relationships. For long props, choose broadside, three-quarter or lengthwise views according to the silhouette and action needed.

**19. Le rappel de résolution contredit l’export actuel — a, e.** `SKILL:274` donne encore 1,333 comme échelle finale, contre 1 aux lignes 26 et 196. Aucun gain de densité ne justifie de conserver cette valeur héritée.

`SKILL.md:274`, remplacement :
> - Pixel-sized post parameters must scale with output resolution. Final export defaults to `--scale 1`; use 4/3 only when 2K is explicitly requested. Check the actual render buffer when calibrating reduced-size stills.

**20. Retirer l’historique qui encombre la consigne — e, d.** Les scores anciens n’indiquent pas quoi faire sur un nouveau film ; l’incapacité générale des sous-agents à écrire n’est pas démontrée pour les prochains environnements. Garder les contrats et les contrôles, pas ces traces de session.

`SKILL.md:207–209`, remplacement :
> Start from `templates/bridge/` or `templates/whale/` in `src/videos/<name>/`. Reuse the rendering chain and helpers; adapt story, layout, cast, materials and light to the current brief and `references/DENSITY.md`.

`SKILL.md:263`, remplacement :
> 4. **Verify the look** with a Codex review using side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`). Give frame numbers and the smallest fix for colour, lighting, ink, textures, characters, depth and composition. Use `references/STAGING.md` for temporal checks; when work is delegated, send each fix to its owner.

`SKILL.md:278`, remplacement exact : chaîne vide, supprimer la ligne.

## Vérification et limites

Lecture des quatre fichiers demandés et des deux bilans. Exécution inchangée de `density_check.py` sur les deux films : les cinq valeurs de la table sont reproduites (Tudor : 4,2 / 16,3 / 13,8 / 35,0 / 5,3 ; référence : 1,8 / 3,1 / 0,0 / 6,6 / 12,6). Cela confirme leur protocole automatique, pas un comptage fiable des plans ni une mesure de qualité. Les corrections proposées ne réduisent pas l’ambition visuelle ; elles retirent des obligations sans preuve et distinguent objectif artistique et alerte numérique.

Pas de nouveau visionnage ni d’écoute, pas de validation historique du scénario hypothétique, pas d’exécution des remplacements proposés. Risque restant : la qualité et la lisibilité du plan de 20 s devront être jugées sur un animatique ; aucun quota ne les garantit. Seul ce rapport a été écrit, les quatre sources sont inchangées.
