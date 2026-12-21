"""Installe Blender Agent Studio (ifbars/blender-agent-studio) comme un seul skill : le routeur visible du modèle,
les 12 spécialistes rangés dessous (non chargés, lus par chemin). Ni plugin, ni MCP, ni add-on.

Usage : python scripts/install_ifbars_blender_skills.py <checkout ifbars/blender-agent-studio> [dossier skills]
Le dossier skills vaut ~/.claude/skills par défaut. Un skill déjà présent n'est pas écrasé.
"""
import shutil
import sys
from pathlib import Path

NAME = "blender-agent-studio"
PLUGIN = Path("plugins") / NAME
ROUTE = (
    " Preferred for modeling a single object or prop (Gavri's choice, 2026-12-21); for a whole scene or architecture,"
    " use scenario-blender-expert."
)
NOTE = (
    "\n> **Installation locale (gavri-plugins, option de la base vidéo, choisie pour les objets) :** les chemins "
    "`plugins/blender-agent-studio/...` ci-dessous sont relatifs à `~/.claude/skills/blender-agent-studio/` : lis les "
    "spécialistes par ce chemin (ils ne sont pas des skills chargeables). Pas de plugin, de MCP ni d'add-on "
    "(`blender_check_setup` et `bun run doctor` n'existent pas ici) : Blender sans fenêtre "
    "(`blender -b --factory-startup --python-exit-code 1 -P script.py`), rendus via `sg render -c`. Les scripts Python "
    "des spécialistes (`lathe_mesh.py`, `inspect_asset.py`, `render_evidence.py`) se lancent tels quels, "
    "`poly-haven-cli.ts` avec `node`.\n"
)


def localize(text: str) -> str:
    """Ajoute la phrase de routage à la description et la note après le frontmatter."""
    if "Installation locale (gavri-plugins" in text:
        return text
    if not text.startswith("---\n"):
        raise ValueError("SKILL.md sans frontmatter")
    end = text.index("\n---", 4)
    front = text[:end].split("\n")
    i = next(n for n, line in enumerate(front) if line.startswith("description: "))
    front[i] += ROUTE
    body = text.index("\n", end + 1)
    return "\n".join(front) + text[end : body + 1] + NOTE + text[body + 1 :]


def install(checkout: Path, dest: Path) -> Path:
    if not (checkout / "SKILL.md").is_file() or not (checkout / PLUGIN / "skills").is_dir():
        raise SystemExit(f"SKILL.md ou {PLUGIN}/skills absent de {checkout}")
    target = dest / NAME
    if target.exists():
        raise SystemExit(f"déjà installé, rien n'est écrit : {target}")
    shutil.copytree(checkout / PLUGIN, target / PLUGIN, ignore=shutil.ignore_patterns("node_modules", ".git"))
    for name in ("LICENSE", "THIRD_PARTY_NOTICES.md"):
        if (checkout / name).is_file():
            shutil.copy(checkout / name, target / name)
    text = (checkout / "SKILL.md").read_text(encoding="utf-8")
    (target / "SKILL.md").write_text(localize(text), encoding="utf-8")
    return target


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        raise SystemExit(__doc__)
    dest = Path(sys.argv[2]) if len(sys.argv) == 3 else Path.home() / ".claude/skills"
    target = install(Path(sys.argv[1]), dest)
    count = len(list((target / PLUGIN / "skills").glob("*/SKILL.md")))
    print(f"{NAME} installé dans {target} (routeur visible, {count} spécialistes lus par chemin)")
