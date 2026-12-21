import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class BasesTests(unittest.TestCase):
    def test_every_entry_has_a_declared_base_and_tier(self):
        inventory = json.loads((ROOT / "claude/inventory.json").read_text(encoding="utf-8"))
        bases = {key for key in inventory["bases"] if key != "how_to_add"}
        self.assertIn("commun", bases)
        entries = [e for k in ("plugins", "skills", "mcp_servers", "user_hooks") for e in inventory[k]] + [inventory["video_setup"], inventory["vscode_settings"]]
        used = set()
        for entry in entries:
            self.assertIn(entry.get("base"), bases, entry)
            self.assertIn(entry.get("tier"), {"core", "optional"}, entry)
            used.add(entry["base"])
        self.assertEqual(used, bases, "a declared base owns no entry")
        self.assertEqual([k for k in bases if inventory["bases"][k].get("always")], ["commun"])
        names = [e.get("id") or e.get("name") for e in entries if e.get("id") or e.get("name")]
        self.assertEqual(len(names), len(set(names)), "an entry is listed twice")

    def test_pstack_skills_are_code_core(self):
        inventory = json.loads((ROOT / "claude/inventory.json").read_text(encoding="utf-8"))
        place = {s["name"]: (s["base"], s["tier"]) for s in inventory["skills"]}
        for name in ("statechart", "correct", "show-me-your-work"):
            self.assertEqual(place[name], ("code", "core"), name)
        video_setup = inventory["video_setup"]
        self.assertEqual((video_setup["base"], video_setup["tier"]), ("video", "optional"))

    def test_copied_skills_exist(self):
        inventory = json.loads((ROOT / "claude/inventory.json").read_text(encoding="utf-8"))
        for skill in inventory["skills"]:
            match = re.search(r"copy (plugins/personal-skills/skills/[\w-]+)", skill.get("install", ""))
            if match:
                self.assertTrue((ROOT / match.group(1) / "SKILL.md").is_file(), skill["name"])


    def test_docs_list_every_entry(self):
        inventory = json.loads((ROOT / "claude/inventory.json").read_text(encoding="utf-8"))
        names = [(e.get("id") or e["name"]).split("@")[0] for k in ("plugins", "skills", "mcp_servers") for e in inventory[k]]
        names += ["vscode-settings", "video_setup"]
        for doc in ("claude/INSTALL.md", "README.md", "INVENTAIRE.md"):
            text = (ROOT / doc).read_text(encoding="utf-8").lower()
            missing = [n for n in names if n.lower() not in text]
            self.assertEqual(missing, [], doc)


if __name__ == "__main__":
    unittest.main()
