"""Installe les 15 skills scenario-blender-* de scenario-labs/skills : scenario-blender-expert visible du modèle, les 14 spécialistes manuels.

Usage : python scripts/install_scenario_blender_skills.py <checkout scenario-labs/skills> [dossier skills]
Le dossier skills vaut ~/.claude/skills par défaut. Un skill déjà présent n'est pas écrasé.
"""
import shutil
import sys
from pathlib import Path

from install_blender_agent_skills import manual_only

NOTE = (
    "\n> **Installation locale (gavri-plugins, option de la base vidéo) :** `scenario-blender-expert` est le seul skill de l'ensemble "
    "visible du modèle ; les 14 spécialistes sont en `disable-model-invocation: true` (pas de contexte ajouté). Pour ouvrir un spécialiste, "
    "lis directement `~/.claude/skills/<nom>/SKILL.md` (l'outil Skill refuse de les charger ; `skill_get` n'existe pas ici). "
    "Pas de service, de plugin ni de MCP Scenario : utilise uniquement le canal sans fenêtre "
    "(`blender -b --factory-startup --python-exit-code 1 -P script.py`), rendus via `sg render -c`.\n"
)
ENTRY = "scenario-blender-expert"


def add_note(text: str) -> str:
    if "Installation locale (gavri-plugins" in text:
        return text
    end = text.index("\n---", 4)
    body = text.index("\n", end + 1)
    return text[: body + 1] + NOTE + text[body + 1 :]


def install(checkout: Path, dest: Path) -> list[str]:
    sources = sorted((checkout / "skills/dcc/blender").glob("scenario-blender-*/SKILL.md"))
    if not sources:
        raise SystemExit(f"aucun skills/dcc/blender/scenario-blender-*/SKILL.md dans {checkout}")
    clashes = [s.parent.name for s in sources if (dest / s.parent.name).exists()]
    if clashes:
        raise SystemExit("déjà installés, rien n'est écrit : " + ", ".join(clashes))
    done = []
    for skill_md in sources:
        target = dest / skill_md.parent.name
        shutil.copytree(skill_md.parent, target)
        text = (target / "SKILL.md").read_text(encoding="utf-8")
        text = add_note(text) if target.name == ENTRY else manual_only(text)
        (target / "SKILL.md").write_text(text, encoding="utf-8")
        done.append(target.name)
    shutil.copy(checkout / "LICENSE", dest / ENTRY / "LICENSE")
    return done


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        raise SystemExit(__doc__)
    dest = Path(sys.argv[2]) if len(sys.argv) == 3 else Path.home() / ".claude/skills"
    names = install(Path(sys.argv[1]), dest)
    print(f"{len(names)} skills installés dans {dest} ({ENTRY} visible, spécialistes manuels)")
