import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class InstagramReelsOptionTests(unittest.TestCase):
    def test_option_is_video_optional_and_pinned(self):
        inventory = json.loads((ROOT / "claude/inventory.json").read_text(encoding="utf-8"))
        entry = next(s for s in inventory["skills"] if s["name"] == "instagram-reels")
        self.assertEqual((entry["base"], entry["tier"]), ("video", "optional"))
        sha = entry["source"]["ref"]
        self.assertRegex(sha, r"^[0-9a-f]{40}$")
        self.assertIn(f"checkout {sha}", entry["install"])          # l'installation suit le commit déclaré
        self.assertIn("install.sh --link", entry["install"])
        self.assertIn("install.ps1\" -Link", entry["install"])           # Windows PowerShell
        self.assertEqual(entry["install"].count(f"checkout {sha}"), 2)    # les deux shells suivent le même commit
        self.assertNotIn("gh repo clone", entry["install"])                 # dépôt public : pas de compte GitHub
        self.assertEqual(entry["install"].count("git clone https://github.com/gaviash/instagram-reels-cli.git"), 2)
        self.assertIn("uv", {d["name"] for d in inventory["system_dependencies"]})
        for doc in ("claude/INSTALL.md", "INVENTAIRE.md"):
            self.assertIn("instagram-reels", (ROOT / doc).read_text(encoding="utf-8"), doc)


if __name__ == "__main__":
    unittest.main()
