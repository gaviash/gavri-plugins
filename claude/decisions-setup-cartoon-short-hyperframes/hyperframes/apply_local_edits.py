#!/usr/bin/env python3
"""Réapplique les modifications manuelles de HYPERFRAMES.md (section 4) aux skills HyperFrames.

Usage : python3 apply_local_edits.py <dossier skills> [<dossier skills> ...]
Exemple : python3 apply_local_edits.py ~/.claude/plugins/cache/hyperframes/hyperframes/0.9.99/skills ~/.claude/skills
Le texte vient de ../../HYPERFRAMES.md ; relancer le script ne duplique rien.
"""
import re
import sys
from pathlib import Path

GUIDE = Path(__file__).resolve().parents[2] / "HYPERFRAMES.md"
section4 = GUIDE.read_text(encoding="utf-8").split("## 4.", 1)[1]
audio_block = re.search(r"````markdown\n(.*?)````", section4, re.S).group(1)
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

EDITS = {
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
