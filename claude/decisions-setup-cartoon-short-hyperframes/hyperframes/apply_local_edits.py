#!/usr/bin/env python3
"""Réapplique les modifications manuelles de HYPERFRAMES.md (section 4) aux skills HyperFrames.

Usage : python3 apply_local_edits.py <dossier skills> [<dossier skills> ...]
Exemple : python3 apply_local_edits.py ~/.claude/plugins/cache/hyperframes/hyperframes/0.10.56 plugins/personal-skills/skills
Le texte vient de ../../HYPERFRAMES.md ; relancer le script ne duplique rien.
"""
import re
import sys
from pathlib import Path

GUIDE = Path(__file__).resolve().parents[2] / "HYPERFRAMES.md"
section4 = GUIDE.read_text(encoding="utf-8").split("## 4.", 1)[1]
_blocks = re.findall(r"````markdown\n(.*?)````", section4, re.S)
audio_block = next(b for b in _blocks if b.startswith("## The person's audio sources"))
studio_block = next(b for b in _blocks if b.startswith("## Studio standard"))
transcripts_cmd = re.search(r"par\n   `` (.*?) ``\n", section4, re.S).group(1)

# Point 3 du guide : plus aucune doc des envois à HeyGen (events, feedback, télémétrie).
DROP_FILES = ["hyperframes-cli/references/feedback.md", "media-use/references/telemetry-dashboard.md"]
DROP_SECTIONS = {
    "hyperframes-cli/references/preview-render.md": ["### feedback (report after rendering)"],
    "hyperframes-registry/references/search.md": ["### Report what the catalog does not have"],
    "hyperframes-cli/references/upgrade-info-misc.md": ["## telemetry"],
    "media-use/references/meta.md": ["## Telemetry", "## Privacy"],
}
DROP_LINE = re.compile(r"^.*(`npx hyperframes events|feedback --rating|said no to usage notes|\(2026-12-16\)).*\n", re.M)
SUBS = [(" Then send `skill_completed`.", ""), (", `feedback` |", " |"), (", telemetry |", " |"),
        ("; `events` is skills' own telemetry. Don't run them.", ". Don't run them."),
        ("benchmark, telemetry, asset", "benchmark, asset"), ("usage stats, telemetry, privacy", "usage stats"), (", the beacon included,", ""), ("including the usage beacon, and ", "including ")]


def drop_section(text, heading):
    level = len(heading) - len(heading.lstrip("#"))
    m = re.search(rf"^{re.escape(heading)}\n.*?(?=^#{{1,{level}}} |\Z)", text, re.M | re.S)
    return (text[:m.start()] + text[m.end():], 1) if m else (text, 0)


def strip_reporting(root):
    for rel in DROP_FILES:
        if (root / rel).exists():
            (root / rel).unlink()
            print(f"{root / rel}: supprimé")
    for path in sorted(root.rglob("*.md")):
        rel = path.relative_to(root).as_posix()
        text = old = path.read_text(encoding="utf-8")
        text = DROP_LINE.sub("", text)
        for heading in DROP_SECTIONS.get(rel, []):
            text, _ = drop_section(text, heading)
        for a, b in SUBS:
            text = text.replace(a, b)
        if text != old:
            path.write_text(text, encoding="utf-8")
            print(f"{path}: doc des envois retirée")

# Point 5 du guide : renvoi vers la référence des spots pub « à la 1600.agency »
SPOTS_1600 = ("**Ad spot in the 1600.agency motion-design style** (problem → brand → real product proof → reward → end card): "
              "read `~/.claude/plugins/marketplaces/gavri-plugins/claude/references/spots-1600/README.md` first. It holds the finished research "
              "(12 films described shot by shot), a tested 51 s silent-spot template (with voice-over, one-sided product and desktop-app variants), reading rules, the production recipe, pitfalls and the defects "
              "reviews always find: no new research needed.")

# Points 7 à 11 du guide : le skill HyperFrames suit le Studio standard (film Astra, 2026-12-20)
USE_LINE = ("Use it for every video unless another framework or a plain browser recording is asked for, and push it to its limits: "
            "Blender, Python and FFmpeg feed it whenever the film gains from it (Studio standard below).")
RENDER_LINE = ("- Render drafts as often as the review loop needs. Once the person has picked the storyline and validated the script, "
               "work autonomously to the delivered file (Studio standard); otherwise render when the person approves the Studio preview, "
               "asks for the file or asks for no stops, after your check and review pass.")
SOUND_LINE = ("With no music source, use the person's audio sources (`/media-use`) and let Astra (Codex) choose by ear and validate designed sounds; "
              "never deliver a film silent without asking. Sound is designed with the picture from the first cut, not added at the end.")
BLENDER_3D = ("**Blender or three.js.** Blender (EEVEE on the GPU, driven in Python with `blender -b`) is the default for anything that must look real, "
              "about 80 % of 3D shots: a pre-rendered plate (PNG sequence composited in Python, played as `<video>`) for a cinematic shot, separate passes "
              "(lines, clay, final) to recombine, or a GLB with baked textures and light when HyperFrames must drive the object. three.js for small or "
              "interactive pieces built from timeline time. Recipes, robustness and checks: `~/.claude/plugins/marketplaces/gavri-plugins/claude/references/studio-films/README.md`.")

EDITS = {
    "hyperframes/SKILL.md": [
        ("studio", "## Contract", studio_block + "\n## Contract", "## Studio standard"),
        ("use-line", "Use it unless another framework or a plain browser recording is asked for.", USE_LINE, "push it to its limits: Blender"),
        ("work-loop", "- A new film over ~15 s that tells something: its type's file (below),",
         "- A new film over ~15 s that tells something: the reference study and the studio guide (Studio standard), its type's file (below),",
         "the reference study and the studio guide (Studio standard)"),
        ("render-line", re.compile(r"^- Render when the person approves the Studio preview, asks for the file or asks for no stops, after your check and review pass; otherwise stop at the preview and wait\.$", re.M),
         RENDER_LINE, "work autonomously to the delivered file (Studio standard)"),
    ],
    "hyperframes/references/sound.md": [
        ("sound", re.compile(r"^With no music source \(no `heygen` sign-in and no local model\), deliver silent and say so in one line with how to add one\. Do not spend the run building an audio chain or writing music in code: nobody can hear whether it is good\.$", re.M),
         SOUND_LINE, "let Astra (Codex) choose by ear"),
    ],
    "hyperframes/references/review.md": [
        ("hear", "Say that you measured the audio without hearing it.",
         "Say whether Astra (Codex) listened to it (studio guide) or the audio was only measured.", "Say whether Astra (Codex) listened"),
        ("loop", "A second pass only when a P0 is still open.", "Loop render, review and fix until Astra and Sol both answer ready (Studio standard).", "both answer ready"),
        ("note", "(mark the audio as unmeasured until you have a render)",
         "(mark the audio as unmeasured until you have a render; say whether Astra listened)", "say whether Astra listened"),
    ],
    "hyperframes/references/types/3d.md": [
        ("blender", "\n\n## Deterministic by construction", "\n\n" + BLENDER_3D + "\n\n## Deterministic by construction", "**Blender or three.js.**"),
    ],
    "media-use/SKILL.md": [
        ("row", re.compile(r"^\| Transcripts \| `[^|]*` \(Parakeet or whisper\)[^|]*\|", re.M),
         f"| Transcripts | {transcripts_cmd} |", "always pass a multilingual model"),
        ("audio", "## Looks on real footage", audio_block + "\n## Looks on real footage",
         "## The person's audio sources"),
    ],
    "hyperframes/references/types/launch.md": [
        ("spots1600", "## Real UI, never a mockup", SPOTS_1600 + "\n\n## Real UI, never a mockup", "references/spots-1600"),
    ],
    "hyperframes-cli/SKILL.md": [
        ("transcribe", "run `transcribe`, then",
         "run `transcribe --model small` (multilingual; never a `*.en` model), then",
         "transcribe --model small"),
    ],
}


def apply(root: Path) -> None:
    for rel, edits in EDITS.items():
        path = root / rel
        if not path.exists():
            print(f"{path}: absent, ignoré")
            continue
        text = path.read_text(encoding="utf-8")
        for name, old, new, marker in edits:
            if marker in text:
                print(f"{path}: {name} déjà appliqué")
                continue
            if isinstance(old, re.Pattern):
                text, n = old.subn(new.replace("\\", "\\\\"), text, count=1)
            else:
                n = text.count(old)
                text = text.replace(old, new, 1)
            if not n:
                sys.exit(f"{path}: ancre introuvable pour « {name} », adapter la section 4 du guide à cette version")
            print(f"{path}: {name} appliqué")
        path.write_text(text, encoding="utf-8")
    strip_reporting(root)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for arg in sys.argv[1:]:
        apply(Path(arg).expanduser())
