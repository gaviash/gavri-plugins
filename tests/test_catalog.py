import json
import tempfile
import unittest
from pathlib import Path

from scripts.sync_humanizer import FILES, ROOT, update


class CatalogTests(unittest.TestCase):
    def test_inventory_paths_exist(self):
        inventory = json.loads((ROOT / "config/inventory.json").read_text(encoding="utf-8"))
        for plugin in inventory["plugins"]:
            for version in plugin["versions"]:
                self.assertTrue((ROOT / plugin["path"] / version).is_dir())
        for skill in inventory["skills"]:
            self.assertTrue((ROOT / skill["path"] / "SKILL.md").is_file())

    def test_catalog_targets_and_versions(self):
        catalog = json.loads((ROOT / ".agents/plugins/marketplace.json").read_text(encoding="utf-8"))
        for entry in catalog["plugins"]:
            plugin = (ROOT / entry["source"]["path"]).resolve()
            self.assertTrue(plugin.is_relative_to(ROOT))
            manifest = json.loads((plugin / "plugin.json").read_text(encoding="utf-8"))
            self.assertEqual(manifest["name"], entry["name"])
            skills = list((plugin / "skills").glob("*/SKILL.md"))
            self.assertTrue(skills)
            for skill in skills:
                self.assertTrue(skill.read_text(encoding="utf-8").startswith("---"))
            if entry["name"] == "humanizer":
                self.assertIn(f'version: "{manifest["version"]}"', skills[0].read_text(encoding="utf-8"))
                self.assertIn("MIT License", (plugin / "LICENSE").read_text(encoding="utf-8"))

    def test_update_and_reject_invalid_input_before_writing(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            plugin = root / "plugins/humanizer"
            plugin.mkdir(parents=True)
            manifest = plugin / "plugin.json"
            manifest.write_text('{"name": "humanizer", "version": "1.0.0"}', encoding="utf-8")
            files = {"SKILL.md": '---\nname: humanizer\nmetadata:\n  version: "2.0.0"\n---\nNew instructions\n', "agents/openai.yaml": "interface: {}\n", "LICENSE": "MIT License\n"}
            update(root, "a" * 40, files)
            self.assertEqual(json.loads(manifest.read_text())["version"], "2.0.0")
            for source, target in FILES.items():
                self.assertEqual((plugin / target).read_text(), files[source])
            before = (plugin / "skills/humanizer/SKILL.md").read_bytes()
            for sha, altered in [("../main", files), ("b" * 40, {**files, "LICENSE": "Different license"}), ("b" * 40, {**files, "SKILL.md": "wrong"})]:
                with self.assertRaises(ValueError):
                    update(root, sha, altered)
                self.assertEqual((plugin / "skills/humanizer/SKILL.md").read_bytes(), before)


if __name__ == "__main__":
    unittest.main()
