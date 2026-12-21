import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from install_scenario_blender_skills import ENTRY, install  # noqa: E402
from install_blender_agent_skills import FLAG  # noqa: E402


class ScenarioBlenderInstallTests(unittest.TestCase):
    def test_install_marks_every_skill_manual_and_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in (ENTRY, "scenario-blender-blockout"):
                skill = root / "src/skills/dcc/blender" / name
                skill.mkdir(parents=True)
                (skill / "SKILL.md").write_text(f'---\nname: {name}\ndescription: "x"\n---\n\nCorps\n', encoding="utf-8")
            (root / "src/LICENSE").write_text("MIT License\n", encoding="utf-8")
            dest = root / "skills"
            dest.mkdir()
            self.assertEqual(install(root / "src", dest), ["scenario-blender-blockout", ENTRY])
            head = lambda n: (dest / n / "SKILL.md").read_text(encoding="utf-8").split("\n---", 1)[0]
            self.assertNotIn(FLAG, head(ENTRY))
            self.assertIn(FLAG, head("scenario-blender-blockout"))
            self.assertIn("Installation locale", (dest / ENTRY / "SKILL.md").read_text(encoding="utf-8"))
            self.assertTrue((dest / ENTRY / "LICENSE").is_file())
            with self.assertRaises(SystemExit):
                install(root / "src", dest)


if __name__ == "__main__":
    unittest.main()
