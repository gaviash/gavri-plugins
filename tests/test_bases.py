import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load():
    data = json.loads((ROOT / "config/bases.json").read_text(encoding="utf-8"))
    inventory = json.loads((ROOT / "config/inventory.json").read_text(encoding="utf-8"))
    return data, inventory


class BasesTests(unittest.TestCase):
    def test_every_skill_and_plugin_sits_in_exactly_one_base_or_is_removed(self):
        data, inventory = load()
        removed = set(data.get("removed", {}))
        for kind in ("skills", "plugins"):
            placed = [name for base in data["bases"].values() for tier in ("core", "optional") for name in base[tier][kind]]
            self.assertEqual(len(placed), len(set(placed)), f"{kind} listed twice")
            self.assertFalse(set(placed) & removed, "a removed entry is still offered")
            inventoried = {entry["name"] for entry in inventory[kind]}
            self.assertEqual(set(placed) | (removed & inventoried), inventoried, kind)

    def test_only_commun_is_always_installed_and_pstack_is_code_core(self):
        data, _ = load()
        self.assertEqual([k for k, base in data["bases"].items() if base.get("always")], ["commun"])
        for name in ("statechart", "correct", "show-me-your-work"):
            self.assertIn(name, data["bases"]["code"]["core"]["skills"])
        self.assertLessEqual({"apify", "frontend", "figma"}, set(data["removed"]))


if __name__ == "__main__":
    unittest.main()
