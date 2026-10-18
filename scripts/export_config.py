"""Back up configuration, skills and plugin packages without credentials or sessions."""

import json
import re
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXCLUDED = {".git", ".github", "__pycache__", "node_modules", ".venv", "auth.json", ".DS_Store", ".codex-remote-plugin-install.json", ".marketplace-plugin-source.json"}
TOKEN = re.compile(r"(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-(?:proj-|ant-)?[A-Za-z0-9_-]{30,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----)")
SECRET_KEY = re.compile(r"(?:token|secret|password|api[_-]?key|authorization|credential)", re.I)


def check_config(value):
    for key, item in value.items():
        if isinstance(item, dict):
            check_config(item)
        elif SECRET_KEY.search(key) and item and not key.endswith("_env_var"):
            raise ValueError(f"Sensitive configuration field requires manual redaction: {key}")


def safe_bytes(path):
    data = path.read_bytes()
    if TOKEN.search(data.decode("utf-8", errors="ignore")):
        raise ValueError(f"Possible credential found in {path.name}; export stopped")
    return data


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def copy_package(source, destination):
    for path in source.rglob("*"):
        relative = path.relative_to(source)
        if any(part in EXCLUDED or part.startswith(".env") for part in relative.parts):
            continue
        if path.is_symlink() or path.is_junction():
            raise ValueError(f"Review linked package resource: {relative}")
        if path.is_file():
            save(destination / relative, safe_bytes(path))


def write_inventory(root, inventory):
    lines = ["# Contenu du dépôt", "", "Liste générée à chaque export de la configuration. Les liens pointent vers les fichiers sauvegardés ; leur présence ne signifie pas qu'ils sont tous actifs ou compatibles avec tous les agents.", "", "## Configuration et maintenance", ""]
    for folder in ["config/windows", "config/portable", "scripts", "tests", ".github/workflows"]:
        for path in sorted((root / folder).rglob("*")):
            if path.is_file() and "__pycache__" not in path.parts:
                relative = path.relative_to(root).as_posix()
                lines.append(f"- [{relative}]({relative})")
    lines += ["", "- [Inventaire technique et sources](config/inventory.json)", "- [Guide d'installation et de restauration](README.md)", "- [Instructions de maintenance](AGENTS.md)", "- [Catalogue des plugins installables](.agents/plugins/marketplace.json)", "", "## Plugins installables du catalogue", ""]
    for path in sorted((root / "plugins").glob("*/plugin.json")):
        manifest = json.loads(path.read_text(encoding="utf-8"))
        lines.append(f"- [{manifest['name']}]({path.relative_to(root).as_posix()})")
    lines += ["", "## Skills personnels", "", f"{len(inventory['skills'])} skills, répartis entre les plugins Humanizer et Skills personnels.", "", "| Skill | Fichiers |", "| --- | --- |"]
    for skill in sorted(inventory["skills"], key=lambda item: item["name"]):
        lines.append(f"| {skill['name']} | [SKILL.md]({skill['path']}/SKILL.md) |")
    lines += ["", "## Skills système sauvegardés", ""]
    for name in inventory["system_skills"]:
        lines.append(f"- [{name}](vendor/system-skills/{name}/SKILL.md)")
    lines += ["", "## Packages des plugins sauvegardés", "", "L'état indiqué est celui connu dans la configuration exportée. « Non précisé » ne signifie pas désactivé.", "", "| Catalogue | Plugin | Versions sauvegardées | État configuré |", "| --- | --- | --- | --- |"]
    for plugin in inventory["plugins"]:
        state = "Activé" if plugin["enabled"] is True else "Désactivé" if plugin["enabled"] is False else "Non précisé"
        versions = ", ".join(f"[{version}]({plugin['path']}/{version})" for version in plugin["versions"])
        lines.append(f"| {plugin['marketplace']} | {plugin['name']} | {versions} | {state} |")
    config_path = root / "config/windows/.codex/config.toml"
    config = tomllib.loads(config_path.read_text(encoding="utf-8"))
    lines += ["", "## Serveurs MCP déclarés", "", "Les déclarations sont sauvegardées ; les services et connexions ne sont pas inclus.", ""]
    lines += [f"- `{name}`" for name in sorted(config.get("mcp_servers", {}))]
    lines += ["", "## Exclusions", "", "Identifiants, clés et jetons, fichiers `.env` et `auth.json`, conversations, historiques, mémoires, bases de données et dépendances installées. Les métadonnées d'installation et les dossiers `latest` en double sont exclus.", "", "La tâche hebdomadaire propose les mises à jour Humanizer. Le reste de la sauvegarde et cette liste sont actualisés par `python scripts/export_config.py` ou lors d'une maintenance demandée.", ""]
    save(root / "INVENTAIRE.md", "\n".join(lines).encode("utf-8"))


def export(home, root):
    source = home / ".codex/config.toml"
    raw = safe_bytes(source)
    config = tomllib.loads(raw.decode("utf-8"))
    check_config(config)
    save(root / "config/windows/.codex/config.toml", raw)
    portable = []
    section = ""
    for line in raw.decode("utf-8").splitlines(keepends=True):
        if line.startswith("["):
            section = line.strip().strip("[]")
        if not section and re.match(r"\s*notify\s*=", line):
            continue
        if section.startswith(("projects.", "mcp_servers.node_repl", "hooks.state", "tui.model_availability_nux", "desktop.open-in-target-preferences.perPath")):
            continue
        if section.startswith("marketplaces.") and config["marketplaces"][section.split(".", 1)[1]].get("source_type") == "local":
            continue
        portable.append(line)
    portable_text = "".join(portable).rstrip() + "\n"
    tomllib.loads(portable_text)
    save(root / "config/portable/config.toml", portable_text.encode("utf-8"))
    for relative in [".codex/AGENTS.md", ".agents/.skill-lock.json", ".codex/plugins/data/ponytail-ponytail/.ponytail-active"]:
        path = home / relative
        if path.is_file():
            save(root / "config/windows" / relative, safe_bytes(path))
    for path in (home / ".codex/rules").glob("*.rules"):
        save(root / "config/windows/.codex/rules" / path.name, safe_bytes(path))
    skills = []
    plugin = root / "plugins/personal-skills"
    for location in [".agents/skills", ".codex/skills"]:
        for folder in sorted((home / location).iterdir()):
            if folder.name.startswith(".") or not (folder / "SKILL.md").is_file():
                continue
            skills.append({"name": folder.name, "restore_to": f"{location}/{folder.name}", "path": "plugins/humanizer/skills/humanizer" if folder.name == "humanizer" else f"plugins/personal-skills/skills/{folder.name}"})
            if folder.name == "humanizer":
                continue
            copy_package(folder, plugin / "skills" / folder.name)
    cache = home / ".codex/plugins/cache"
    installed = [{"marketplace": market.name, "name": plugin.name, "versions": sorted(version.name for version in plugin.iterdir() if version.is_dir() and version.name != "latest" and any(p.is_file() for p in version.rglob("*"))), "enabled": config.get("plugins", {}).get(f"{plugin.name}@{market.name}", {}).get("enabled")} for market in sorted(cache.iterdir()) if market.is_dir() for plugin in sorted(market.iterdir()) if plugin.is_dir()]
    for entry in installed:
        entry["path"] = f'vendor/plugins/{entry["marketplace"]}/{entry["name"]}'
        for version in entry["versions"]:
            copy_package(cache / entry["marketplace"] / entry["name"] / version, root / entry["path"] / version)
    system = home / ".codex/skills/.system"
    system_skills = sorted(p.name for p in system.iterdir() if p.is_dir() and (p / "SKILL.md").is_file()) if system.exists() else []
    for name in system_skills:
        copy_package(system / name, root / "vendor/system-skills" / name)
    inventory = {"skills": skills, "plugins": installed, "marketplaces": config.get("marketplaces", {}), "system_skills": system_skills, "excluded": ["credentials, auth.json and .env", "sessions, history, memories and databases", "installation metadata, duplicate latest folders and dependency caches", "global application state containing conversation data"]}
    save(root / "config/inventory.json", (json.dumps(inventory, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
    write_inventory(root, inventory)
    print(f"Exported {len(skills)} user skills and {len(installed)} plugin inventory entries")


if __name__ == "__main__":
    export(Path.home(), ROOT)
