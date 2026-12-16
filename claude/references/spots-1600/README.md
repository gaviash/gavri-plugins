# Spots pub en motion design (référence 1600.agency)

À lire avant de concevoir un spot publicitaire avec HyperFrames, pour ne pas refaire la veille.

1. `GUIDE_SPOT.md` : le guide. En tête : périmètre, règles non négociables, checklist.
   - § 2 Fil rouge : cinq familles, méthode en six étapes, validation.
   - § 3 Écriture : structure minutée en 7 actes, procédés de 1600, rédaction et temps de lecture, pastilles, processus.
   - § 4 Motion design : principes (dont l'interface en cinq temps), cadence, courbes et durées, transitions, le jus (sursauts d'emphase), typographie et composition.
   - Variantes : produit à un seul côté (§ 3.1), voix off (§ 3.6), app web desktop (§ 4.6).
   - § 5 Son, § 6 production HyperFrames et pièges techniques, § 7 défauts à vérifier avant chaque revue.
   - Les cas concrets d'Au Bon Étudiant sont dans des encadrés « Exemple ».
2. `videos.md` : les 12 films analysés avec le passage à revoir en priorité, et le reste de la chaîne.
3. `descriptions/desc_A.md`, `desc_B.md`, `desc_C.md` : chaque film décrit par gpt-6.3-astra (transcription, découpage horodaté, fil rouge, écriture, motion, son, défauts). Les planches d'images d'origine ne sont pas conservées. 180 Ko au total : n'ouvrir que le film à revoir (choisi dans `videos.md`).
4. `prompts/` : modèles de prompts (veille vidéo par astra, choix de la musique à l'écoute, revue Codex d'un film, revue d'un rendu par astra). Remplacer le contexte, les chemins et les temps.

Réglages des revues : Codex `gpt-6.2-sol` en effort **high** ; astra `gpt-6.3-astra` en effort **medium** ; toujours `--dangerously-bypass-approvals-and-sandbox` ; mode fast autorisé jusqu'au 2026-12-31.
