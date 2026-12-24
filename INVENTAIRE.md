# Inventaire Claude Code

Une ligne par outil, classée par base. Les versions, sources et commandes sont dans [claude/inventory.json](claude/inventory.json) ; l'installation suit [claude/INSTALL.md](claude/INSTALL.md).

## Socle commun (toujours installé)

| Outil | Niveau | À quoi il sert |
| --- | --- | --- |
| **Humanizer** (plugin) | cœur | Réécrire un texte qui sonne IA sans changer le sens. |
| **session-band** (mod) | cœur | Bandeau au-dessus du prompt : tour, vitesse, coût, compte à rebours du cache, contexte. Patch local pour afficher cache-warm. |
| **cc-plugin-you-should-know** (mod intégré) | cœur | Note sous le prompt quand un agent annexe repère un oubli. |
| **handoff** (mod maison) | cœur | `/handoff` rédige le contexte à coller dans une nouvelle session. |
| **cache-warm** (mod maison) | cœur | `/warm 3h` garde le cache du prompt chaud pendant une pause, `/warm off` l'arrête. |
| **i-have-adhd** (skill et hook) | cœur | Réponses pour un lecteur TDAH, chargées à chaque session par le hook `SessionStart`. |
| **find-skills** | cœur | Chercher et installer un skill. |
| **Réglages VS Code** (`vscode-settings`) | cœur | Réglages de l'extension Claude Code, seulement si VS Code est installé. |
| **excalidraw-diagram-generator** | option | Diagrammes Excalidraw. |

## Base code

| Outil | Niveau | À quoi il sert |
| --- | --- | --- |
| **Superpowers** (plugin) | cœur | Méthode : brainstorming, plans, TDD, débogage, revue. |
| **Ponytail** (plugin) | cœur | Plus petit changement complet, revue, audit, dette ; règle valeur/coût ajoutée par patch, carte du code coupée (`PONYTAIL_MAP=0`). |
| **frontend-design** (plugin) | cœur | Direction visuelle des interfaces. |
| **impeccable** | cœur | Design, critique et finition d'interfaces (UX, accessibilité, typo, motion). |
| **playwright** (CLI) | cœur | Piloter un navigateur depuis le terminal, sans écran. |
| **improve-codebase-architecture** (avec codebase-design, domain-modeling et grilling) | cœur | `/improve-codebase-architecture` : modules creux, couplages, zones difficiles à tester, rapport HTML. domain-modeling est manuel. |
| **create-verification-skill** · **maintain-verification-skill** | cœur | Créer puis entretenir un skill `verify-<app>` par projet (pstack). Manuels. |
| **statechart** | cœur | Vérifier une logique d'états avec TLA+/TLC et présenter le diagramme sur un artifact Claude (slides), ou en Mermaid à défaut (pstack). |
| **correct** | cœur | Rendre impossible une erreur corrigée par l'utilisateur (pstack). |
| **show-me-your-work** | cœur | `/show-me-your-work` : journal de décisions, puis présentation du travail (pstack). |
| **security-audit** | option | Audit de sécurité de Cloudflare. **Manuel** : seul `/security-audit` le lance. |
| **reverse-engineer-anything** et **MCP REA** | option | Rétro-ingénierie (Ghidra, JDK, JADX) ; skill manuel (`/reverse-engineer-anything`) ; MCP coupé par défaut, activé à la demande. |
| **vitrine-premium** (maison) | option | `/vitrine-premium` : site vitrine ou landing très animé dès la V1. |

## Base video (montage vidéo)

| Outil | Niveau | À quoi il sert |
| --- | --- | --- |
| **HyperFrames** (plugin) | cœur | Faire des vidéos en HTML : spots, lancements, explainers, sous-titres, musique, rendu. Avec whisper.cpp multilingue, sources de sons de Gavri et guides [studio-films](claude/references/studio-films/README.md) et [spots-1600](claude/references/spots-1600/README.md) ([HYPERFRAMES.md](claude/HYPERFRAMES.md)). |
| **Watch** (plugin) | cœur | Regarder une vidéo (URL ou fichier) : images et transcription. |
| **cartoon-3d-short** (maison) | option | Shorts cartoon : personnages 2D dans un monde 3D, three.js et Remotion, voix Fish Audio. |
| **instagram-reels** (maison) | option | Veille Instagram sans compte : CLI `reels` et son skill (recherche, tendances, téléchargement). |
| **blender-agent-studio** (option `ifbars-blender-agent-studio`) | option | Blender sans fenêtre pour modéliser un objet seul. |
| **scenario-blender-skills** | option | Blender sans fenêtre pour une scène ou de l'architecture (`scenario-blender-expert`). |
| **blender-agent-skills** | option | Blender sans fenêtre pour l'export glTF, les LOD, l'UV, le baking et le rig (`blender-core`). |
| **video_setup** | option | Décisions vidéo de Gavri, mémoire, films livrés, projet Remotion, clé Fish Audio sur le Drive. |

Les trois options Blender demandent Blender 5.3.1. Chacune n'expose qu'un point d'entrée au modèle ; ses spécialistes sont lus par chemin.

## Retirés

MCP Blender, connecteurs claude.ai inutilisés (dont HyperFrames by HeyGen), Apify, PdfCraft, plugin skill-creator, plugin MCP Playwright, skill frontend. Raisons et dates : `removed` dans [claude/inventory.json](claude/inventory.json).
