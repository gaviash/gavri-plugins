import tempfile
import unittest
from pathlib import Path

from scripts.export_config import check_config, export, safe_bytes


class ExportTests(unittest.TestCase):
    def test_secret_fields_and_tokens_are_rejected(self):
        with self.assertRaises(ValueError):
            check_config({"mcp": {"API_KEY": "private-value"}})
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "example"
            path.write_text("ghp_" + "a" * 36)
            with self.assertRaises(ValueError):
                safe_bytes(path)

    def test_export_keeps_skills_without_credentials_or_machine_services(self):
        with tempfile.TemporaryDirectory() as folder:
            home = Path(folder) / "home"
            root = Path(folder) / "output"
            for relative in [".codex/rules", ".codex/skills/.system/example", ".agents/skills/demo", ".codex/plugins/cache/catalog/example/1.0.0", ".codex/plugins/cache/catalog/example/latest"]:
                (home / relative).mkdir(parents=True)
            (home / ".codex/plugins/cache/catalog/example/1.0.0/plugin.json").write_text('{"name":"example"}')
            (home / ".codex/plugins/cache/catalog/example/1.0.0/.env").write_text('secret')
            (home / ".codex/skills/.system/example/SKILL.md").write_text('---\nname: example\n---\n')
            (home / ".codex/config.toml").write_text('model="example"\nnotify=["local.exe"]\n[mcp_servers.node_repl]\ncommand="local.exe"\n[features]\nmulti_agent=true\n')
            (home / ".codex/auth.json").write_text('secret')
            (home / ".agents/skills/demo/SKILL.md").write_text('---\nname: demo\n---\n')
            (home / ".agents/skills/demo/.env").write_text('secret')
            export(home, root)
            portable = (root / "config/portable/config.toml").read_text()
            self.assertIn('model="example"', portable)
            self.assertIn('multi_agent=true', portable)
            self.assertNotIn("local.exe", portable)
            self.assertTrue((root / "plugins/personal-skills/skills/demo/SKILL.md").is_file())
            self.assertTrue((root / "vendor/plugins/catalog/example/1.0.0/plugin.json").is_file())
            self.assertTrue((root / "vendor/system-skills/example/SKILL.md").is_file())
            self.assertFalse((root / "vendor/plugins/catalog/example/latest").exists())
            self.assertFalse(any(p.name in {".env", "auth.json"} for p in root.rglob("*")))
            listing = (root / "INVENTAIRE.md").read_text(encoding="utf-8")
            self.assertIn("plugins/personal-skills/skills/demo/SKILL.md", listing)
            self.assertIn("vendor/plugins/catalog/example/1.0.0", listing)
            self.assertIn("`node_repl`", listing)
            self.assertNotIn("local.exe", listing)
