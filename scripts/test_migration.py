import importlib.util
import json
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
        self.algo_root = self.root / "AlgoMaster"
        self.curriculum_file = self.root / "curriculum.json"
        self.curriculum_file.write_text(
            json.dumps({
                "problems": {
                    "max-consecutive-ones": {
                        "phase": "Phase 1: Array and String Patterns",
                        "mainTopic": "Arrays and Strings Basics",
                        "subtopic": "Traversal and Counting",
                    },
                    "swap-two-numbers": {
                        "phase": "Phase 1: Array and String Patterns",
                        "mainTopic": "Beginner On-Ramp",
                        "subtopic": None,
                    },
                }
            }),
            encoding="utf-8",
        )
        self.patches = [
            patch.object(migration, "ROOT", self.root),
            patch.object(migration, "ALGOMASTER_ROOT", self.algo_root),
            patch.object(migration, "CURRICULUM_FILE", self.curriculum_file),
        ]
        for item in self.patches:
            item.start()

    def tearDown(self):
        for item in reversed(self.patches):
            item.stop()
        self.temp.cleanup()

    def make_legacy_problem(self, problem_slug, difficulty="Easy"):
        problem = self.algo_root / "legacy-topic" / difficulty / problem_slug
        problem.mkdir(parents=True)
        (problem / "solution.py").write_text("print('only code')\n", encoding="utf-8")
        (problem / "README.md").write_text(
            f"# {problem_slug.replace('-', ' ').title()}\n\n"
            "| Field | Value |\n|---|---|\n"
            f"| **Platform problem ID** | `{problem_slug}` |\n"
            f"| **Canonical problem ID** | `{problem_slug}` |\n"
            f"| **Difficulty** | {difficulty} |\n",
            encoding="utf-8",
        )
        return problem

    def run_migration(self, *args):
        with patch("sys.argv", ["migrate_algomaster_paths.py", *args]):
            migration.main()

    def test_dry_run_does_not_move_files(self):
        source = self.make_legacy_problem("max-consecutive-ones")
        self.run_migration()
        destination = self.algo_root / "arrays-and-strings-basics" / "traversal-and-counting" / "max-consecutive-ones"
        self.assertTrue(source.exists())
        self.assertFalse(destination.exists())

    def test_apply_uses_curriculum_json_and_preserves_solution(self):
        source = self.make_legacy_problem("max-consecutive-ones")
        self.run_migration("--apply")
        destination = self.algo_root / "arrays-and-strings-basics" / "traversal-and-counting" / "max-consecutive-ones"

        self.assertFalse(source.exists())
        self.assertEqual((destination / "solution.py").read_text(encoding="utf-8"), "print('only code')\n")
        readme = (destination / "README.md").read_text(encoding="utf-8")
        self.assertIn("| **Difficulty** | Easy |", readme)
        self.assertIn("| **Main topic** | Arrays and Strings Basics |", readme)
        self.assertIn("| **Subtopic** | Traversal and Counting |", readme)
        self.assertIn("| **Phase** | Phase 1: Array and String Patterns |", readme)
        self.assertIn("| **Classification status** | Mapped |", readme)
        self.assertIn("| **Classification source** | curriculum-json |", readme)

    def test_missing_subtopic_uses_general(self):
        self.make_legacy_problem("swap-two-numbers")
        self.run_migration("--apply")
        destination = self.algo_root / "beginner-on-ramp" / "general" / "swap-two-numbers"
        readme = (destination / "README.md").read_text(encoding="utf-8")
        self.assertIn("| **Subtopic** | General (no named subtopic) |", readme)
        self.assertIn("| **Classification status** | Mapped |", readme)

    def test_unknown_slug_is_uncategorized_and_needs_review(self):
        self.make_legacy_problem("unknown-problem")
        self.run_migration("--apply")
        destination = self.algo_root / "uncategorized" / "general" / "unknown-problem"
        readme = (destination / "README.md").read_text(encoding="utf-8")
        self.assertIn("| **Main topic** | Uncategorized |", readme)
        self.assertIn("| **Subtopic** | General (needs review) |", readme)
        self.assertIn("| **Classification status** | Needs review |", readme)
        self.assertIn("| **Classification source** | unmapped |", readme)

    def test_destination_conflict_does_not_overwrite_or_move_source(self):
        source = self.make_legacy_problem("max-consecutive-ones")
        destination = self.algo_root / "arrays-and-strings-basics" / "traversal-and-counting" / "max-consecutive-ones"
        destination.mkdir(parents=True)
        (destination / "solution.py").write_text("keep me\n", encoding="utf-8")

        self.run_migration("--apply")

        self.assertTrue(source.exists())
        self.assertEqual((destination / "solution.py").read_text(encoding="utf-8"), "keep me\n")


if __name__ == "__main__":
    unittest.main()
