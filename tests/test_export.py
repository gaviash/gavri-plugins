import json
import tempfile
import unittest
from pathlib import Path

from scripts.export_config import check_config, export, filter_config, inventory_bundles, safe_bytes


class ExportTests(unittest.TestCase):
    def test_configuration_excludes_builtin_plugins_and_preserves_added_connections(self):
        config = 'model="example"\n[plugins."browser@openai-bundled"]\nenabled=true\n[plugins."base44@openai-curated-remote"]\nenabled=true\n[plugins."github@openai-curated-remote"]\nenabled=true\n[mcp_servers.node_repl]\ncommand="generated.exe"\n[mcp_servers.rea]\ncommand="rea.exe"\n'
        filtered = filter_config(config)
        self.assertNotIn("browser", filtered)
        self.assertNotIn("base44", filtered)
        self.assertNotIn("generated.exe", filtered)
        self.assertIn("github@openai-curated-remote", filtered)
        self.assertIn('command="rea.exe"', filtered)

    def test_bundles_merge_related_skills_and_plugin_copies(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "config/windows/.agents").mkdir(parents=True)
            (root / "config/windows/.codex").mkdir(parents=True)
            (root / "config/windows/.codex/config.toml").write_text('[mcp_servers.rea]\n[mcp_servers.node_repl]\n')
            lock = {"skills": {name: {"source": "heygen-com/hyperframes"} for name in ["figma", "hyperframes", "media-use"]}}
            (root / "config/windows/.agents/.skill-lock.json").write_text(json.dumps(lock))
            inventory = {
                "skills": [{"name": name, "path": f"skills/{name}"} for name in ["figma", "hyperframes", "media-use", "base44-cli", "base44-sdk", "reverse-engineer-anything", "pdf", "new-skill"]],
                "plugins": [{"name": name, "marketplace": "openai-bundled" if name in {"browser", "chrome"} else "custom", "path": f"plugins/{name}", "versions": ["1.0.0"]} for name in ["base44", "pdf", "browser", "chrome"]],
                "system_skills": [],
            }
            bundles = inventory_bundles(root, inventory)
            self.assertEqual(set(bundles), {"hyperframes", "rea", "pdf", "new-skill"})
            self.assertEqual(bundles["hyperframes"][2], "skills/hyperframes/SKILL.md")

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
            for relative in [".agents/skills/base44-sdk", ".codex/plugins/cache/openai-bundled/browser/1.0.0", ".codex/plugins/cache/openai-curated-remote/base44/1.0.0"]:
                (home / relative).mkdir(parents=True)
                (home / relative / "SKILL.md").write_text('---\nname: excluded\n---\n')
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
            self.assertFalse((root / "vendor/system-skills").exists())
            self.assertFalse((root / "vendor/plugins/openai-bundled").exists())
            self.assertFalse((root / "vendor/plugins/openai-curated-remote/base44").exists())
            self.assertFalse((root / "plugins/personal-skills/skills/base44-sdk").exists())
            self.assertFalse((root / "vendor/plugins/catalog/example/latest").exists())
            self.assertFalse(any(p.name in {".env", "auth.json"} for p in root.rglob("*")))
            listing = (root / "INVENTAIRE.md").read_text(encoding="utf-8")
            self.assertIn("plugins/personal-skills/skills/demo/SKILL.md", listing)
            self.assertIn("vendor/plugins/catalog/example/1.0.0", listing)
            self.assertIn("config/windows/.codex/config.toml", listing)
            self.assertNotIn("local.exe", listing)
