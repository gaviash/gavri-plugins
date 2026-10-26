"""Validate the restoration manifest without downloading or installing components."""

import hashlib
import json
import re
import tomllib
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]


def check():
    inventory = json.loads((ROOT / "codex/inventory.json").read_text(encoding="utf-8"))
    components = inventory["components"]
    ids = [entry["id"] for entry in components]
    assert len(ids) == len(set(ids)), "Duplicate components"
    assert not any(name == "base44" or name.startswith("base44-") for name in ids)
    dependencies = {entry["id"] for entry in inventory["system_dependencies"]}
    assert len(dependencies) == len(inventory["system_dependencies"]), "Duplicate dependency IDs"
    covered = []
    for entry in components:
        assert entry["kind"] in {"plugin", "skill_bundle", "local_skill", "mcp_and_skill", "account_plugin"}
        assert entry["install"], entry["id"]
        assert set(entry.get("requires", [])) <= dependencies, entry["id"]
        assert set(entry.get("providers_for_full_observed_setup", [])) <= dependencies, entry["id"]
        source = entry["source"]
        if "url" in source:
            url = urlparse(source["url"])
            assert url.scheme == "https" and url.hostname and not url.username and not url.password, entry["id"]
        else:
            path = (ROOT / source["path"]).resolve()
            assert path.is_relative_to(ROOT) and path.is_file(), entry["id"]
            assert hashlib.sha256(path.read_bytes()).hexdigest() == source["sha256"], entry["id"]
        if entry["kind"] in {"plugin", "skill_bundle"}:
            assert re.fullmatch(r"[0-9a-f]{40}", source["ref"]), entry["id"]
        if entry["kind"] == "plugin":
            assert source["version_matches_observed"], entry["id"]
        covered.extend(entry.get("covers_skills", []))
    assert len(covered) == len(set(covered)), "A local skill would be installed twice"
    assert set(covered) == set(inventory["observed_local_skill_names"]), "Missing or unexpected local skills"
    for key in ["settings_file", "windows_settings_file"]:
        config = tomllib.loads((ROOT / inventory[key]).read_text(encoding="utf-8"))
        assert not {"projects", "hooks", "mcp_servers", "notify"} & config.keys()
    assert not (ROOT / "vendor").exists() and not (ROOT / "plugins").exists(), "Heavy package copy reintroduced"
    config = tomllib.loads((ROOT / inventory["settings_file"]).read_text(encoding="utf-8"))
    assert config["sandbox_mode"] == "danger-full-access", "Expected YOLO sandbox mode"
    assert config["approval_policy"] == "never", "Expected YOLO approval policy"
    for document in ROOT.rglob("*.md"):
        if ".tmp" in document.parts:
            continue
        for target in re.findall(r"\]\(([^)]+)\)", document.read_text(encoding="utf-8")):
            if "://" not in target and not target.startswith("#"):
                path = (document.parent / target.split("#", 1)[0]).resolve()
                assert path.is_relative_to(ROOT) and path.exists(), (document.name, target)
    print(f"OK: {len(components)} components, {len(covered)} skills, {len(dependencies)} dependencies; pointers and local content validated")


if __name__ == "__main__":
    check()
