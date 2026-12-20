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

    def make_problem(self, title, slug, with_solution=True, platform="AlgoMaster", canonical_id=None):
        folder = self.root / platform / "Arrays and Strings Basics" / "Easy" / slug
        folder.mkdir(parents=True)
        (folder / "README.md").write_text(
            f"# {title}\n\n"
            "| Field | Value |\n|---|---|\n"
            f"| **Platform** | {platform} |\n"
            f"| **Platform problem ID** | `{slug}` |\n"
            f"| **Canonical problem ID** | `{canonical_id or slug}` |\n"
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

    def test_canonical_id_deduplicates_different_titles_across_platforms(self):
        self.make_problem(
            "Max Consecutive Ones",
            "max-consecutive-ones",
            platform="AlgoMaster",
            canonical_id="shared-problem-id",
        )
        self.make_problem(
            "Binary Array Maximum",
            "binary-array-maximum",
            platform="LeetCode",
            canonical_id="shared-problem-id",
        )

        roots = stats.platform_roots()
        problems, platform_keys, total, _ = stats.problem_records(roots)

        self.assertEqual(set(problems), {"shared-problem-id"})
        self.assertEqual(len(platform_keys), 2)
        self.assertEqual(total, 2)

    def test_dashboard_includes_code_push_release_link(self):
        generated = stats.render_readme()
        self.assertIn("Code-push", generated)
        self.assertIn("https://github.com/rifulgoyal/coding-solutions/releases/download/v1.7.0/Code-push-v1.7.0.zip", generated)
        self.assertIn("./Algomaster-extension/", generated)

    def test_update_readme_does_not_modify_problem_readmes(self):
        folder = self.make_problem("Sample Problem", "sample-problem")
        readme = folder / "README.md"
        original = readme.read_text(encoding="utf-8") + "\n## User notes\nKeep this section.\n"
        readme.write_text(original, encoding="utf-8")

        stats.update_readme()

        self.assertEqual(readme.read_text(encoding="utf-8"), original)

    def test_dashboard_has_no_daily_generation_timestamp(self):
        generated = stats.render_readme()
        self.assertNotIn("Dashboard generated automatically on", generated)

    def test_dashboard_workflow_is_event_driven_and_only_stages_root_readme(self):
        workflow = Path(__file__).resolve().parents[1] / ".github" / "workflows" / "update-stats.yml"
        content = workflow.read_text(encoding="utf-8")

        self.assertNotIn("schedule:", content)
        self.assertIn("workflow_dispatch:", content)
        self.assertIn("'**/README.md'", content)
        self.assertIn("'!README.md'", content)
        self.assertIn("git add -- README.md", content)
        self.assertNotIn("git add -A", content)

    def test_dashboard_uses_problem_titles_not_curriculum_category(self):
        self.make_problem("Max Consecutive Ones", "max-consecutive-ones")
        self.make_problem("Length of Last Word", "length-of-last-word")
        generated = stats.render_readme()

        self.assertIn("**2**", generated)
        self.assertIn("AlgoMaster", generated)
        self.assertNotIn("| [**Algomaster-extension**]", generated)


if __name__ == "__main__":
    unittest.main()
