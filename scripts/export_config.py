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


BUNDLE_INFO = {
    "hyperframes": ("HyperFrames", "Création vidéo et animation : promos, vidéos explicatives, sous-titres, musique, Figma et présentations."),
    "humanizer": ("Humanizer", "Réécriture naturelle en conservant le sens et les faits."),
    "rea": ("REA — Reverse Engineer Anything", "Reverse engineering ; skill et déclaration du serveur MCP REA."),
    "base44": ("Base44", "Développement Base44 : CLI, SDK, dépannage et travail dans le sandbox distant."),
    "watch": ("Watch / Claude Video", "Analyse de vidéos à partir des images et de la transcription."),
    "ponytail": ("Ponytail", "Développement minimal, revue de code, audit et suivi de la dette."),
    "apify": ("Apify", "Scraping, développement d’Actors et intégration du SDK."),
    "frontend": ("Frontend", "Conventions et bonnes pratiques de développement d’interfaces."),
    "find-skills": ("Find Skills", "Recherche de skills à installer."),
    "playwright": ("Playwright", "Automatisation du navigateur depuis le terminal."),
    "pdf": ("PDF", "Lecture, création, rendu et vérification de PDF ; copies locale et OpenAI regroupées."),
    "office": ("Documents et modèles OpenAI", "Documents Word, feuilles de calcul, présentations et modèles réutilisables."),
    "computer-use": ("Navigation et contrôle de l’ordinateur", "Navigateur, Chrome, contrôle de l’ordinateur et backend Node REPL."),
    "codex-tools": ("Outils Codex", "Revue de code, outils de l’application et gestion des plugins."),
    "github": ("GitHub", "Accès aux dépôts, issues et pull requests."),
    "pages": ("ChatGPT Pages / Space", "Création, modification et organisation des pages et espaces."),
    "sites": ("Sites", "Création et gestion de sites web."),
    "work-pets": ("Work Pets", "Création et gestion des compagnons animés ChatGPT."),
    "visualize": ("Visualize", "Visualisations et outils interactifs dans la conversation."),
    "system": ("Skills système OpenAI", "Génération d’images, documentation OpenAI, revue, création et installation de skills."),
}
PLUGIN_BUNDLES = {
    **dict.fromkeys(["documents", "presentations", "spreadsheets", "template-creator", "openai-templates"], "office"),
    **dict.fromkeys(["browser", "chrome", "computer-use", "unified-computer-use"], "computer-use"),
    **dict.fromkeys(["code-review", "codex-app-tools", "plugin-management"], "codex-tools"),
}


def inventory_bundles(root, inventory):
    lock_path = root / "config/windows/.agents/.skill-lock.json"
    origins = json.loads(lock_path.read_text(encoding="utf-8")).get("skills", {}) if lock_path.exists() else {}
    sources = {"heygen-com/hyperframes": "hyperframes", "base44/skills": "base44", "blader/humanizer": "humanizer", "vercel-labs/skills": "find-skills"}
    bundles = {}
    for skill in inventory["skills"]:
        name = skill["name"]
        key = sources.get(origins.get(name, {}).get("source"), name)
        if name == "reverse-engineer-anything":
            key = "rea"
        if name.startswith("base44-"):
            key = "base44"
        target = f"{skill['path']}/SKILL.md"
        bundles.setdefault(key, (name, "Skill personnel sauvegardé.", target))
        if name == key:
            bundles[key] = (name, "Skill personnel sauvegardé.", target)
    for plugin in inventory["plugins"]:
        name = plugin["name"]
        key = PLUGIN_BUNDLES.get(name, name)
        if not plugin["versions"]:
            continue
        target = f"{plugin['path']}/{plugin['versions'][-1]}"
        title, description = name, "Plugin sauvegardé."
        for manifest_path in [root / target / "plugin.json", root / target / ".codex-plugin/plugin.json"]:
            if manifest_path.exists():
                manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
                title = manifest.get("interface", {}).get("displayName", name)
                break
        if title == "Mermaid Chart":
            description = "Création, validation et affichage de diagrammes Mermaid."
        bundles.setdefault(key, (title, description, target))
    if inventory["system_skills"]:
        bundles["system"] = ("", "", "vendor/system-skills")
    config = tomllib.loads((root / "config/windows/.codex/config.toml").read_text(encoding="utf-8"))
    for name in config.get("mcp_servers", {}):
        key = {"rea": "rea", "node_repl": "computer-use"}.get(name, name)
        bundles.setdefault(key, (name, "Serveur MCP déclaré ; connexion à rétablir sur la nouvelle installation.", "config/windows/.codex/config.toml"))
    return {key: (*BUNDLE_INFO.get(key, (title, description)), target) for key, (title, description, target) in bundles.items()}


def write_inventory(root, inventory):
    lines = ["# Mes ensembles sauvegardés", "", "Une ligne par ensemble installé. Les sous-skills d’un même outil et ses copies locale/plugin sont regroupés."]
    bundles = inventory_bundles(root, inventory)
    primary = [key for key in ["hyperframes", "humanizer", "rea", "base44", "watch", "ponytail", "apify"] if key in bundles]
    other = sorted(set(bundles) - set(primary), key=lambda key: bundles[key][0].casefold())
    for heading, keys in [("Bundles ajoutés", primary), ("Autres outils et composants OpenAI", other)]:
        if not keys:
            continue
        lines += ["", f"## {heading}", "", "| Ensemble | À quoi il sert | Référence |", "| --- | --- | --- |"]
        for key in keys:
            title, description, target = bundles[key]
            lines.append(f"| **{title}** | {description} | [Fichiers]({target}) |")
    lines += ["", "HyperFrames comprend tous ses workflows vidéo et ses modules techniques. Base44 regroupe CLI, SDK et dépannage. REA regroupe le skill et le MCP. Watch et Ponytail incluent leurs propres sous-skills. Le détail de chaque fichier et les versions restent dans l’[inventaire technique](config/inventory.json).", "", "## Installation depuis ce dépôt", "", "Le catalogue distribue les skills personnels dans deux packages : **Humanizer** et **Gavri — Skills personnels**. Ce sont les packages d’installation ; les ensembles ci-dessus décrivent les outils qu’ils contiennent ou dont les fichiers sont sauvegardés.", "", "Voir le [guide d’installation et de restauration](README.md). Les packages OpenAI archivés ne rétablissent pas les connexions aux services.", "", "## Configuration et maintenance incluses", "", "- [Configuration Windows](config/windows/.codex/config.toml) et [version portable](config/portable/config.toml).", "- [Instructions, règles et état Ponytail](config/windows/.codex) ; [sources des skills](config/windows/.agents/.skill-lock.json).", "- [Scripts d’export et de mise à jour](scripts), [tests](tests) et [automatisations GitHub](.github/workflows).", "- [Consignes de maintenance](AGENTS.md) et [catalogue d’installation](.agents/plugins/marketplace.json).", "", "## Actualisation", "", "Cette liste est régénérée à chaque export. La tâche hebdomadaire propose les mises à jour Humanizer ; les autres ensembles sont sauvegardés lors des exports ou d’une maintenance demandée.", "", "Les identifiants, clés, jetons, conversations, historiques, mémoires et dépendances installées sont exclus. La présence d’un ensemble dans la sauvegarde ne garantit pas son activation ni sa compatibilité avec tous les agents.", ""]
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
