# Dépendances du skill cartoon-3d-short

Installation testée sur Linux le 2026-11-03. Source du skill : https://github.com/mromidev/claude-animated-shorts (commit e3b817b, licence MIT).

## Emplacement
- Skill global (scope utilisateur) : `~/.claude/skills/cartoon-3d-short/`

## Outils système
| Outil | Rôle | Installation |
|---|---|---|
| Node.js ≥ 22 + npx | Remotion, scripts `.mjs` | déjà présent |
| Python 3.13 | scripts audio et QA | `uv venv -p 3.13` (Python 3.15 n'a pas de roues pour onnxruntime/piper) |
| uv | création du venv | Homebrew |
| FFmpeg | conversion audio, mux, QA | Homebrew |
| openai-whisper | timing des mots (`words.json`) | Homebrew (`whisper`) ; modèles `base.en` / `small.en` téléchargés au premier lancement dans `~/.cache/whisper` |

## Environnement Python dédié
`~/.local/share/cartoon-short-venv` (Python 3.13) :
```bash
uv venv -p 3.13 ~/.local/share/cartoon-short-venv
uv pip install -p ~/.local/share/cartoon-short-venv/bin/python numpy scipy piper-tts pillow
```
- `numpy`, `scipy` : requis par `templates/audio/*.py` et `templates/scripts/*.py` ; `pillow` : `short_qa.py` et `sbs_sheet.py`.
- `piper-tts` : synthèse vocale locale (CPU, sans clé API).

## Voix
- Voix Piper : `en_US-ryan-high` dans `~/.local/share/piper-voices/`
  ```bash
  cd ~/.local/share/piper-voices && ~/.local/share/cartoon-short-venv/bin/python -m piper.download_voices en_US-ryan-high
  ```
- Script ajouté : `templates/scripts/make_voice.sh script.txt <dossier> [voix]` → `voice.wav` (48 kHz mono) + `words.json` (`[{w, s, e}]`).

## Non fourni par le dépôt d'origine (à créer par projet)
- Projet Remotion : `package.json`, `src/index.ts`, `src/Root.tsx`. Projet de référence créé : `~/remotion-shorts`.
  Versions qui marchent (testé 2026-11-03) : `remotion`/`@remotion/*` 4.0.540, `three` 0.187, `postprocessing` 6.39,
  **`react`/`react-dom` 18.3, `@react-three/fiber` 8.18, `@react-three/postprocessing` 2.19**.
  Avec React 19 + fiber 9 + `@react-three/postprocessing` 3, l'EffectComposer rend une image vide (canvas transparent).
- Linux sans GPU dédié (Intel HD) : stills avec `GL=angle-egl node scripts/bridge-stills.mjs ...` (~21 s/still).
  `angle` par défaut échoue ; `swangle` marche mais plus lent. `bridge-stills.mjs` lit aussi `BROWSER`, `COMP`
  et `INPUT` (inputProps JSON).
- Modèles Kenney (CC0, kenney.nl : Nature Kit + Fantasy Town Kit) en `.glb` dans `public/bridge/kenney/` (liste `KENNEY` dans `templates/bridge/world.ts`). S'ils manquent, les props sont ignorés sans erreur.
- `bridge_merge.py` contient le chemin fictif `"your Remotion project"` à remplacer.

## Disque
Chaque bundle Remotion copie `public/` dans le dossier temporaire. Définir `REMOTION_TMP` / `TEMP` / `TMP` vers un disque avec beaucoup de place.

## GPU Intel sous Linux

Vérifié sur Ubuntu avec Intel HD Graphics 620 le 2026-11-03. Le compte qui lance Claude Code doit pouvoir lire et écrire le périphérique de rendu (`/dev/dri/renderD128` sur cette machine). Sans cet accès, Chrome peut utiliser `llvmpipe` : les graphismes sont alors calculés sur le CPU.

Sur cette configuration Ubuntu, avec le groupe `render` et la commande `setfacl` disponibles :

```bash
sudo usermod -aG render "$USER"
sudo setfacl -m "u:$USER:rw" /dev/dri/renderD128
```

L'appartenance au groupe prend effet à la prochaine connexion ou au redémarrage. L'ACL donne l'accès immédiatement aux nouveaux processus Chrome de la session actuelle ; elle disparaît quand le périphérique est recréé. Adapter le chemin si le GPU utilise un autre périphérique.

Le template `templates/scripts/bridge-stills.mjs` ouvre Chrome une seule fois, le partage entre les captures et le ferme même si un rendu échoue. Sous Linux, son moteur par défaut est `angle-egl` ; `GL` permet de le remplacer. `BROWSER` choisit un autre exécutable Chrome, `COMP` la composition et `INPUT` ses propriétés JSON.

Pour le rendu vidéo, ajouter `--gl=angle-egl` à `npx remotion render`. Remotion réutilise déjà Chrome entre les images d'une même commande de rendu. L'encodage H.264 avec FFmpeg reste indépendant de cette accélération graphique.

Depuis un projet Remotion, vérifier le moteur réellement utilisé :

```bash
node --input-type=module - <<'JS'
import { openBrowser } from '@remotion/renderer';
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle-egl' } });
try {
  const { value } = await browser.connection.send('SystemInfo.getInfo');
  console.log(value.gpu.auxAttributes.glRenderer);
} finally {
  await browser.close({ silent: true });
}
JS
```

Sur cette machine, le résultat attendu contient `Intel(R) HD Graphics 620`, au lieu de `llvmpipe`.

## Ajouts du 2026-11-03 (whale v2/v3)
- **Sous-titres** : ffmpeg doit avoir le filtre `ass` (libass) ; police `Ubuntu` Bold (installée sur ce PC). Script : `templates/scripts/make_subs.py` (python standard, sans numpy).
- **Pauses** : `templates/scripts/pauses.py` (python standard), `make_pauses.py` (venv : numpy), `plan_frames.py`, `assemble.py` (ffmpeg), `render-ranges.mjs` (`@remotion/bundler` + `@remotion/renderer`, déjà dans le projet). Copier `render-ranges.mjs` dans `scripts/` du projet Remotion.
- **Google Drive** : `rclone` v1.75 installé dans `~/.local/bin` (sans sudo, zip de downloads.rclone.org), remote `drive:` déjà configuré dans `~/.config/rclone/rclone.conf`. Ne jamais lancer `rclone link` (rend le fichier public).
- **Exemple complet** : `templates/whale/` (code), `templates/whale_audio/whale_audio.py` (son en un fichier : musique, SFX, mix, `fr()` branché sur les pauses), `templates/SCRIPT_whale.md`.

## Voix : Fish Audio

La voix des films vient de Fish Audio (`templates/scripts/make_fish_lines.py`, bibliothèque standard de Python, aucune installation). Enregistrer la clé une fois, sans qu'elle s'affiche :

```bash
mkdir -p ~/.config/fish-audio && read -rsp 'Clé Fish Audio : ' k && printf '%s' "$k" > ~/.config/fish-audio/api_key && chmod 600 ~/.config/fish-audio/api_key && unset k && echo && echo OK
```

Le modèle `s2.1-pro-free` est gratuit. Whisper reste nécessaire pour contrôler les timings.
