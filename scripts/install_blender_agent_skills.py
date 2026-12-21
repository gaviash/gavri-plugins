"""Installe les 28 skills blender-* d'EL4CTEO/blender-skills : blender-core visible du modèle, les 27 spécialistes manuels.

Usage : python scripts/install_blender_agent_skills.py <checkout EL4CTEO/blender-skills> [dossier skills]
Le dossier skills vaut ~/.claude/skills par défaut. Un skill déjà présent n'est pas écrasé.
"""
import shutil
import sys
from pathlib import Path

FLAG = "disable-model-invocation: true"
NOTE = (
    "\n> **Installation locale (gavri-plugins, option) :** `blender-core` est le seul skill de l'ensemble visible du modèle ; "
    "les 27 spécialistes `blender-*` sont en `disable-model-invocation: true` (pas de contexte ajouté). Pour ouvrir un "
    "spécialiste de la table ci-dessous, lis directement `~/.claude/skills/<nom>/SKILL.md` (l'outil "
    "Skill refuse de les charger). Blender : `BLENDER_EXE=blender`, sans fenêtre, rendus via `sg render -c`.\n"
)


def manual_only(text: str) -> str:
    """Ajoute le drapeau au frontmatter YAML s'il n'y est pas."""
    if not text.startswith("---\n"):
        raise ValueError("SKILL.md sans frontmatter")
    end = text.index("\n---", 4)
    front = text[4:end]
    if FLAG in front:
        return text
    return "---\n" + front + "\n" + FLAG + text[end:]


def add_note(text: str) -> str:
    if "Installation locale (gavri-plugins" in text:
        return text
    head = text.index("\n# ")
    line_end = text.index("\n", head + 1)
    return text[: line_end + 1] + NOTE + text[line_end + 1 :]


def install(checkout: Path, dest: Path) -> list[str]:
    sources = sorted((checkout / "skills").glob("blender-*/SKILL.md"))
    if not sources:
        raise SystemExit(f"aucun skills/blender-*/SKILL.md dans {checkout}")
    clashes = [s.parent.name for s in sources if (dest / s.parent.name).exists()]
    if clashes:
        raise SystemExit("déjà installés, rien n'est écrit : " + ", ".join(clashes))
    done = []
    for skill_md in sources:
        target = dest / skill_md.parent.name
        shutil.copytree(skill_md.parent, target)
        text = (target / "SKILL.md").read_text(encoding="utf-8")
        text = add_note(text) if target.name == "blender-core" else manual_only(text)
        (target / "SKILL.md").write_text(text, encoding="utf-8")
        done.append(target.name)
    shutil.copy(checkout / "LICENSE", dest / "blender-core" / "LICENSE")
    return done


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        raise SystemExit(__doc__)
    dest = Path(sys.argv[2]) if len(sys.argv) == 3 else Path.home() / ".claude/skills"
    names = install(Path(sys.argv[1]), dest)
    print(f"{len(names)} skills installés dans {dest} (blender-core visible, spécialistes manuels)")
