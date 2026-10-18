"""Update the vendored, instruction-only Humanizer package; never run upstream code."""

import json
import re
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
UPSTREAM = "https://github.com/blader/humanizer"
FILES = {
    "SKILL.md": "skills/humanizer/SKILL.md",
    "agents/openai.yaml": "skills/humanizer/agents/openai.yaml",
    "LICENSE": "LICENSE",
}


def download(url):
    with urlopen(Request(url, headers={"User-Agent": "gavri-plugins"}), timeout=30) as response:
        return response.read().decode("utf-8")


def update(root, sha, files):
    if not re.fullmatch(r"[0-9a-f]{40}", sha):
        raise ValueError("Invalid upstream commit")
    skill = files["SKILL.md"]
    if not skill.startswith("---\n") or not re.search(r"(?m)^name: humanizer\s*$", skill):
        raise ValueError("Unexpected skill metadata")
    version = re.search(r"(?m)^  version: [\"']?(\d+\.\d+\.\d+)[\"']?\s*$", skill.split("\n---", 1)[0])
    if not version or "MIT License" not in files["LICENSE"]:
        raise ValueError("Missing version or unexpected license; review upstream manually")
    plugin = root / "plugins/humanizer"
    manifest_path = plugin / "plugin.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["version"] = version[1]
    for source, target in FILES.items():
        destination = plugin / target
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(files[source], encoding="utf-8", newline="\n")
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (plugin / "UPSTREAM.json").write_text(json.dumps({"repository": UPSTREAM, "commit": sha, "version": version[1]}, indent=2) + "\n", encoding="utf-8")
    print(f"Humanizer {version[1]} at {sha}")


if __name__ == "__main__":
    sha = json.loads(download("https://api.github.com/repos/blader/humanizer/commits/HEAD"))["sha"]
    files = {path: download(f"https://raw.githubusercontent.com/blader/humanizer/{sha}/{path}") for path in FILES}
    update(ROOT, sha, files)
