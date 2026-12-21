import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from install_ifbars_blender_skills import NAME, PLUGIN, install  # noqa: E402


class IfbarsBlenderInstallTests(unittest.TestCase):
    def test_install_keeps_layout_adds_routing_and_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            src = root / "src"
            spec = src / PLUGIN / "skills/blender-modeling-workflow"
            spec.mkdir(parents=True)
            (spec / "SKILL.md").write_text("---\nname: blender-modeling-workflow\ndescription: x\n---\n", encoding="utf-8")
            (src / "SKILL.md").write_text(f"---\nname: {NAME}\ndescription: Route Blender work.\n---\n\n# Titre\n", encoding="utf-8")
            (src / "LICENSE").write_text("MIT License\n", encoding="utf-8")
            dest = root / "skills"
            dest.mkdir()
            target = install(src, dest)
            text = (target / "SKILL.md").read_text(encoding="utf-8")
            front, body = text.split("\n---\n", 1)
            self.assertIn("description: Route Blender work. Preferred for modeling a single object", front)
            self.assertIn("Installation locale", body)
            self.assertTrue(body.rstrip().endswith("# Titre"))
            self.assertTrue((target / PLUGIN / "skills/blender-modeling-workflow/SKILL.md").is_file())
            self.assertTrue((target / "LICENSE").is_file())
            with self.assertRaises(SystemExit):
                install(src, dest)


if __name__ == "__main__":
    unittest.main()
