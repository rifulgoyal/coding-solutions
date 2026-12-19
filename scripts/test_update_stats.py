import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import update_stats as stats


class ProblemIdentityTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.root_patch = patch.object(stats, "ROOT", self.root)
        self.root_patch.start()

    def tearDown(self):
        self.root_patch.stop()
        self.temp.cleanup()

    def make_problem(self, title, slug, with_solution=True):
        folder = self.root / "AlgoMaster" / "Arrays and Strings Basics" / "Easy" / slug
        folder.mkdir(parents=True)
        (folder / "README.md").write_text(
            f"# {title}\n\n"
            "| Field | Value |\n|---|---|\n"
            "| **Platform** | AlgoMaster |\n"
            f"| **Platform problem ID** | `{slug}` |\n"
            f"| **Canonical problem ID** | `{slug}` |\n"
            "| **Difficulty** | Easy |\n",
            encoding="utf-8",
        )
        if with_solution:
            (folder / "solution.py").write_text("pass\n", encoding="utf-8")
        return folder

    def test_different_questions_in_same_topic_count_separately(self):
        self.make_problem("Max Consecutive Ones", "max-consecutive-ones")
        self.make_problem("Length of Last Word", "length-of-last-word", with_solution=False)

        # This is extension source code, not a coding platform or user solution.
        extension = self.root / "Algomaster-extension" / "popup"
        extension.mkdir(parents=True)
        (extension / "popup.js").write_text("console.log('extension')\n", encoding="utf-8")

        roots = stats.platform_roots()
        problems, platform_keys, total, languages = stats.problem_records(roots)

        self.assertEqual(len(problems), 2)
        self.assertEqual(set(problems), {"max-consecutive-ones", "length-of-last-word"})
        self.assertEqual(len(platform_keys), 2)
        self.assertEqual(total, 1)
        self.assertEqual(languages["Python"], 1)
        self.assertEqual([root.name for root in roots], ["AlgoMaster"])

    def test_dashboard_uses_problem_titles_not_curriculum_category(self):
        self.make_problem("Max Consecutive Ones", "max-consecutive-ones")
        self.make_problem("Length of Last Word", "length-of-last-word")
        generated = stats.render_readme()

        self.assertIn("**2**", generated)
        self.assertIn("AlgoMaster", generated)
        self.assertNotIn("Algomaster-extension", generated)


if __name__ == "__main__":
    unittest.main()
