import tempfile
import unittest
from pathlib import Path

from scripts.install_blender_agent_skills import FLAG, install


class BlenderSkillsInstallTests(unittest.TestCase):
    def test_install_marks_every_skill_manual_and_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in ("blender-core", "blender-rendering"):
                skill = root / "src/skills" / name
                (skill / "scripts").mkdir(parents=True)
                (skill / "SKILL.md").write_text(f"---\nname: {name}\ndescription: x\n---\n\n# Titre\n\nCorps\n", encoding="utf-8")
            (root / "src/LICENSE").write_text("MIT License\n", encoding="utf-8")
            dest = root / "skills"
            dest.mkdir()
            self.assertEqual(install(root / "src", dest), ["blender-core", "blender-rendering"])
            head = lambda n: (dest / n / "SKILL.md").read_text(encoding="utf-8").split("\n---", 1)[0]
            self.assertNotIn(FLAG, head("blender-core"))
            self.assertIn(FLAG, head("blender-rendering"))
            self.assertIn("Installation locale", (dest / "blender-core/SKILL.md").read_text(encoding="utf-8"))
            self.assertTrue((dest / "blender-core/LICENSE").is_file())
            with self.assertRaises(SystemExit):
                install(root / "src", dest)


if __name__ == "__main__":
    unittest.main()
