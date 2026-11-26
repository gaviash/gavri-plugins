---
name: uacn-spot-v2
description: "Spot promo HyperFrames UACN « Signal » v2 (démarré le 2026-11-26) : emplacement, décisions de Gavri, captures et plan"
metadata:
  node_type: memory
  type: project
  originSessionId: 0ed80125-9aff-5495-a759-6995898b2120
  modified: 2026-11-26T12:52:55.953Z
---

Projet : `~/Documents/Codex/2026-10-18/ouvre-jne-session-remote-de-claude/uacn-spot45/` (v1 de 45 s du 18/10). Plan : `PLAN_v2.md` et `PLAN_v2_review_codex.md`. Captures : `UACN_Spot45_Snapshots_v2/`, avec les scripts Playwright et le backend Base44 simulé dans `_simulation/`. L'app est dans `~/Bureau/UACN_mobile/frontend`, à lancer avec `npx vite --port 5199`.

Décisions de Gavri (2026-11-26) : pas de voix off pour l'instant. La situation de départ doit être très compréhensible et bien visible (dans la v1, elle ne l'était pas du tout). Ajouter une séquence où les points s'échangent contre des cartes cadeaux (Amazon, Uber, Uber Eats) ou des dons. Durée de 50 à 60 s acceptée. Toujours des écrans en version téléphone, sur la dernière version du frontend.

Drive : `drive:UACN_Spot45/v2_2026-11-26/` (rclone ; ignorer l'avertissement sur le client_id). La v1 est dans `drive:UACN_Spot45/`.

État au 2026-11-26 : `renders/UACN_Signal_v2_56s.mp4` (56,25 s), aussi sur Drive. Le minutage passe par des sous-timelines `sub(at, ts)` qui conservent les temps de la v1 (voir les commentaires dans index.html). Le son est construit par `audio/tools/mix.py` : musique CC0 « Unpretentious Reveal » et 22 bruitages CC0 de Freesound, avec les décalages d'attaque dans OFF. Openverse bloque les requêtes (Cloudflare) : passer par le HTML de la recherche Freesound.

Son (2026-11-26) : Gavri a rejeté la musique chill/électro (« Unpretentious Reveal ») et veut une identité sonore tech et affirmée. Trois variantes ont été faites uniquement par remplacement de l'audio sur `renders/UACN_Signal_v2_56s.mp4` (ffmpeg `-c:v copy`, sans refaire le rendu) : A cyberpunk_trailer, B composition originale (`audio/tools/compose.py`, échantillons CC0 réels dans `audio/score/samples`, motif Fa–Do–Sol–Fa), C Hybrid Action. Les bruitages tech sont dans `audio/sfx_tech`. Aucune clé de musique IA n'est disponible (les clés Gemini, OpenAI et Groq de ~/.config/watch/.env sont vides).

Composition (2026-11-26) : Gavri garde la composition personnelle, mais la veut plus légère. Il y a 3 identités dans `audio/tools/compose_styles.py` (verre, pulse, circuit), avec un moteur commun dans `score_lib.py`.

Choix final (2026-11-26) : **Pulse**, ré♭ majeur. Livrée en `renders/UACN_Signal_v2_final_pulse.mp4` et sur Drive (`UACN_Signal_v2_FINAL_pulse.mp4`). `index.html` pointe vers `audio/mix_pulse.wav`. La nappe sample.pad est un accord mineur Fa–La♭–Do : la poser sur la relative mineure.

**Why:** Gavri veut « encore plus de polish, encore plus beau ».
**How to apply:** Codex relit chaque étape (voir [[codex-full-bypass]]). Sons selon [[sound-sources]].
