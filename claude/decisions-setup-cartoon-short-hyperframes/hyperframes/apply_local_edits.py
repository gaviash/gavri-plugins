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
no_usage_note = re.search(r"usage note »\) par\n   `` (.*?) ``\n", section4, re.S).group(1)
USAGE_NOTE = re.compile(r"^(?!.*\(2026-12-16\)).*(`npx hyperframes events|send one `feedback --rating`).*$", re.M)

EDITS = {
    "media-use/SKILL.md": [
        ("row", re.compile(r"^\| Transcripts \| `[^|]*` \(Parakeet or whisper\)[^|]*\|", re.M),
         f"| Transcripts | {transcripts_cmd} |", "always pass a multilingual model"),
        ("audio", "## Looks on real footage", audio_block + "\n## Looks on real footage",
         "## The person's audio sources"),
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
    for path in sorted(root.rglob("*.md")):
        text = path.read_text(encoding="utf-8")
        text, n = USAGE_NOTE.subn(no_usage_note.replace("\\", "\\\\"), text)
        if n:
            path.write_text(text, encoding="utf-8")
            print(f"{path}: usage note retirée")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for arg in sys.argv[1:]:
        apply(Path(arg).expanduser())
