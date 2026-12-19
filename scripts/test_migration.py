import importlib.util
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

MODULE_PATH = Path(__file__).with_name("migrate_algomaster_paths.py")
SPEC = importlib.util.spec_from_file_location("migrate_algomaster_paths", MODULE_PATH)
migration = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(migration)


class MigrationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.source_root = self.root / "AlgoMaster" / "other"
        self.problem = self.source_root / "Easy" / "max-consecutive-ones"
        self.problem.mkdir(parents=True)
        (self.problem / "solution.py").write_text("print('only code')\n", encoding="utf-8")
        (self.problem / "README.md").write_text("Old messy README\n", encoding="utf-8")
        self.root_patch = patch.object(migration, "ROOT", self.root)
        self.source_patch = patch.object(migration, "SOURCE_ROOT", self.source_root)
        self.root_patch.start()
        self.source_patch.start()

    def tearDown(self):
        self.source_patch.stop()
        self.root_patch.stop()
        self.temp.cleanup()

    def test_all_known_curriculum_paths_are_exact(self):
        arrays = migration.MAPPINGS["max-consecutive-ones"]
        length = migration.MAPPINGS["length-of-last-word"]
        beginner = migration.MAPPINGS["swap-two-numbers"]
        self.assertEqual(arrays["main_topic"], "Arrays and Strings Basics")
        self.assertEqual(length["main_topic"], "Arrays and Strings Basics")
        self.assertEqual(arrays["pattern"], "Traversal and Counting")
        self.assertEqual(length["pattern"], "Traversal and Counting")
        self.assertEqual(beginner["main_topic"], "Beginner On-Ramp")
        self.assertEqual(beginner["pattern"], "Variables, I/O and Operators")

    def test_dry_run_does_not_move_files(self):
        with patch("sys.argv", ["migrate_algomaster_paths.py"]):
            migration.main()
        self.assertTrue(self.problem.exists())
        self.assertFalse((self.root / "AlgoMaster" / "arrays-and-strings-basics").exists())

    def test_apply_moves_to_official_chapter_and_rebuilds_readme(self):
        with patch("sys.argv", ["migrate_algomaster_paths.py", "--apply"]):
            migration.main()
        destination = self.root / "AlgoMaster" / "arrays-and-strings-basics" / "Easy" / "max-consecutive-ones"
        self.assertTrue((destination / "solution.py").is_file())
        self.assertEqual((destination / "solution.py").read_text(encoding="utf-8"), "print('only code')\n")
        readme = (destination / "README.md").read_text(encoding="utf-8")
        self.assertIn("Arrays and Strings Basics", readme)
        self.assertIn("Phase 1: Array and String Patterns", readme)
        self.assertIn("Traversal and Counting", readme)
        self.assertIn("solution.py", readme)
        self.assertFalse(self.problem.exists())

    def test_destination_conflict_does_not_overwrite(self):
        destination = self.root / "AlgoMaster" / "arrays-and-strings-basics" / "Easy" / "max-consecutive-ones"
        destination.mkdir(parents=True)
        (destination / "solution.py").write_text("keep me\n", encoding="utf-8")
        with patch("sys.argv", ["migrate_algomaster_paths.py", "--apply"]):
            migration.main()
        self.assertEqual((destination / "solution.py").read_text(encoding="utf-8"), "keep me\n")
        self.assertTrue(self.problem.exists())


if __name__ == "__main__":
    unittest.main()
