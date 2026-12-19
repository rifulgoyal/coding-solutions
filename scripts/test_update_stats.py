import os
import subprocess
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import patch

import update_stats as stats


class StatsTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.root.joinpath("README.md").write_text(
            "# Coding Solutions\n\nIntro.\n\n" + stats.START + "\nold stats\n" + stats.END + "\n\nFooter.\n",
            encoding="utf-8",
        )
        self.root_patch = patch.object(stats, "ROOT", self.root)
        self.root_patch.start()

    def tearDown(self):
        self.root_patch.stop()
        self.temp.cleanup()

    def make_problem(self, path: str, title: str, platform: str, canonical: str, difficulty: str, files: dict):
        folder = self.root / path
        folder.mkdir(parents=True)
        folder.joinpath("README.md").write_text(
            f"# {title}\n\n| Field | Value |\n|---|---|\n"
            f"| **Platform** | {platform} |\n"
            f"| **Platform problem ID** | `{canonical}` |\n"
            f"| **Canonical problem ID** | `{canonical}` |\n"
            f"| **Difficulty** | {difficulty} |\n",
            encoding="utf-8",
        )
        for name, content in files.items():
            folder.joinpath(name).write_text(content, encoding="utf-8")
        return folder

    def test_unique_problems_platforms_and_file_totals(self):
        self.make_problem(
            "AlgoMaster/Arrays and Strings Basics/Easy/max-consecutive-ones",
            "Max Consecutive Ones", "AlgoMaster", "max-consecutive-ones", "Easy",
            {"solution.py": "pass\n", "solution-2.py": "pass\n", "solution.java": "class X {}\n"},
        )
        # No CodeChef README: the folder title must still deduplicate against
        # the AlgoMaster Canonical problem ID generated from the title slug.
        codechef = self.root / "codechef" / "max-consecutive-ones"
        codechef.mkdir(parents=True)
        (codechef / "solution.cpp").write_text("int main() {}\n", encoding="utf-8")
        self.make_problem(
            "leetcode/Easy/length-of-last-word",
            "Length of Last Word", "LeetCode", "length-of-last-word", "Easy",
            {"solution.py": "pass\n"},
        )

        roots = stats.platform_roots()
        problems, platform_keys, total, languages = stats.problem_records(roots)

        self.assertEqual(len(problems), 2)  # Same canonical problem across two platforms.
        self.assertEqual(len(platform_keys), 3)
        self.assertEqual(total, 5)  # Languages and alternative approaches count separately.
        self.assertEqual(languages["Python"], 3)
        self.assertEqual(languages["Java"], 1)
        self.assertEqual(languages["C++"], 1)
        self.assertEqual(problems["max-consecutive-ones"]["difficulty"], "Easy")

    def test_flat_files_group_by_common_stem_across_languages(self):
        folder = self.root / "codechef"
        folder.mkdir()
        (folder / "two-sum.py").write_text("pass\n", encoding="utf-8")
        (folder / "two-sum.java").write_text("class X {}\n", encoding="utf-8")
        (folder / "maximum-subarray.cpp").write_text("int main() {}\n", encoding="utf-8")

        problems, platform_keys, total, _ = stats.problem_records(stats.platform_roots())
        self.assertEqual(len(problems), 2)
        self.assertEqual(len(platform_keys), 2)
        self.assertEqual(total, 3)

    def test_dashboard_replaces_markers_without_removing_other_sections(self):
        folder = self.make_problem(
            "AlgoMaster/Arrays and Strings Basics/Easy/max-consecutive-ones",
            "Max Consecutive Ones", "AlgoMaster", "max-consecutive-ones", "Easy",
            {"solution.py": "pass\n", "solution-2.py": "pass\n"},
        )
        readme = folder / "README.md"
        readme.write_text(
            readme.read_text(encoding="utf-8") + "\n<!-- SOLUTION-FILES:START -->\nold\n<!-- SOLUTION-FILES:END -->\n",
            encoding="utf-8",
        )

        stats.update_readme()
        result = (self.root / "README.md").read_text(encoding="utf-8")
        problem_result = readme.read_text(encoding="utf-8")

        self.assertIn("# Coding Solutions", result)
        self.assertIn("Footer.", result)
        self.assertIn("Unique questions by difficulty", result)
        self.assertIn("Unique questions by platform", result)
        self.assertIn("Solution files by language", result)
        self.assertIn("solution-2.py", problem_result)
        self.assertNotIn("old", problem_result)

    def test_missing_markers_fail_without_rewriting_readme(self):
        readme = self.root / "README.md"
        readme.write_text("# Keep me\n", encoding="utf-8")
        with self.assertRaises(SystemExit):
            stats.update_readme()
        self.assertEqual(readme.read_text(encoding="utf-8"), "# Keep me\n")

    def test_progress_percent_and_zero_total_are_safe(self):
        self.assertIn("0%", stats.progress_bar(0, 0))
        self.assertIn("50%", stats.progress_bar(1, 2))
        generated = stats.render_stats()
        self.assertIn("**—**", generated)
        self.assertNotIn("**100%**", generated)

    def test_git_solution_dates_ignore_readme_only_commits(self):
        problem = self.root / "AlgoMaster" / "arrays" / "Easy" / "sample"
        problem.mkdir(parents=True)
        solution = problem / "solution.py"
        solution.write_text("print(1)\n", encoding="utf-8")
        subprocess.run(["git", "init", "-q"], cwd=self.root, check=True)
        subprocess.run(["git", "config", "user.email", "test@example.com"], cwd=self.root, check=True)
        subprocess.run(["git", "config", "user.name", "Test"], cwd=self.root, check=True)
        env = os.environ.copy()
        env["GIT_AUTHOR_DATE"] = "2026-12-18T12:00:00+00:00"
        env["GIT_COMMITTER_DATE"] = "2026-12-18T12:00:00+00:00"
        subprocess.run(["git", "add", "AlgoMaster"], cwd=self.root, env=env, check=True)
        subprocess.run(["git", "commit", "-qm", "add solution"], cwd=self.root, env=env, check=True)

        (problem / "README.md").write_text("Metadata only\n", encoding="utf-8")
        env["GIT_AUTHOR_DATE"] = "2026-12-19T12:00:00+00:00"
        env["GIT_COMMITTER_DATE"] = "2026-12-19T12:00:00+00:00"
        subprocess.run(["git", "add", "AlgoMaster"], cwd=self.root, env=env, check=True)
        subprocess.run(["git", "commit", "-qm", "update metadata"], cwd=self.root, env=env, check=True)

        script_file = self.root / "scripts"
        script_file.mkdir()
        (script_file / "update_stats.py").write_text("# utility script\n", encoding="utf-8")
        env["GIT_AUTHOR_DATE"] = "2026-12-19T18:00:00+00:00"
        env["GIT_COMMITTER_DATE"] = "2026-12-19T18:00:00+00:00"
        subprocess.run(["git", "add", "scripts"], cwd=self.root, env=env, check=True)
        subprocess.run(["git", "commit", "-qm", "edit dashboard script"], cwd=self.root, env=env, check=True)

        with patch.object(stats, "ROOT", self.root):
            self.assertEqual(stats.git_solution_dates(), [date(2026, 12, 18)])

    def test_streak_only_counts_a_current_or_yesterday_streak(self):
        today = date(2026, 12, 19)
        self.assertEqual(stats.solution_streak([today, today - timedelta(days=1), today - timedelta(days=2)], today), 3)
        self.assertEqual(stats.solution_streak([today - timedelta(days=3)], today), 0)


if __name__ == "__main__":
    unittest.main()
