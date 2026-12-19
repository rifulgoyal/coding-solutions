#!/usr/bin/env python3
"""Rebuild the coding-solutions README statistics from repository files."""

from collections import Counter
from datetime import date
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
START = "<!-- CODING-STATS:START -->"
END = "<!-- CODING-STATS:END -->"
CODE_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".java", ".c", ".h", ".cpp",
    ".cc", ".hpp", ".cs", ".go", ".rs", ".rb", ".swift", ".kt", ".kts",
    ".php", ".scala", ".dart", ".r", ".sql"
}
IGNORED_DIRS = {".git", ".github", "node_modules", "scripts", "assets", "docs", "dist", "build"}


def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def read_metadata(problem_dir: Path) -> dict:
    readme = problem_dir / "README.md"
    if not readme.is_file():
        return {}
    text = readme.read_text(encoding="utf-8", errors="replace")
    result = {}
    title = re.search(r"^#\s+(.+?)\s*$", text, re.M)
    if title:
        result["title"] = title.group(1).strip()
    for label, key in (
        ("Platform", "platform"),
        ("Platform problem ID", "problem_id"),
        ("Canonical problem ID", "canonical_id"),
        ("Difficulty", "difficulty"),
    ):
        match = re.search(rf"^\|\s*\*\*{re.escape(label)}\*\*\s*\|\s*(.*?)\s*\|\s*$", text, re.M | re.I)
        if match:
            result[key] = re.sub(r"[`*_]", "", match.group(1)).strip()
    return result


def platform_roots() -> list[Path]:
    roots = []
    for path in ROOT.iterdir():
        if path.is_dir() and path.name not in IGNORED_DIRS and not path.name.startswith("."):
            if any(file.is_file() and file.suffix.lower() in CODE_EXTENSIONS for file in path.rglob("*")):
                roots.append(path)
    return roots


def solution_files(platform_root: Path) -> list[Path]:
    return [
        path for path in platform_root.rglob("*")
        if path.is_file()
        and path.suffix.lower() in CODE_EXTENSIONS
        and not any(part in IGNORED_DIRS for part in path.relative_to(ROOT).parts)
    ]


def problem_records(roots: list[Path]):
    problems = {}
    platform_problem_keys = set()
    total_solutions = 0
    generic_names = {"solution", "main", "index", "answer", "program", "code"}

    for platform_root in roots:
        files_by_dir = {}
        for file in solution_files(platform_root):
            files_by_dir.setdefault(file.parent, []).append(file)
        total_solutions += sum(len(files) for files in files_by_dir.values())

        for problem_dir, files in files_by_dir.items():
            metadata = read_metadata(problem_dir)
            # Older repositories sometimes keep named problem files directly
            # inside an Easy/Medium/Hard folder instead of one folder per problem.
            if problem_dir.name.lower() in {"easy", "medium", "hard"} and not metadata:
                grouped_files = {}
                for file in files:
                    stem = slug(file.stem)
                    key = "__generic__" if stem in generic_names or re.fullmatch(r"(?:solution|main|answer)-?\d*", stem) else stem
                    grouped_files.setdefault(key, []).append(file)
                candidates = []
                for key, group in grouped_files.items():
                    if key == "__generic__":
                        title = f"{platform_root.name}-{problem_dir.parent.name}-{problem_dir.name}-generic"
                    else:
                        title = group[0].stem.replace("-", " ").replace("_", " ").title()
                    candidates.append((title, group, problem_dir.name.title()))
            else:
                candidates = [(metadata.get("title") or problem_dir.name.replace("-", " ").replace("_", " ").title(), files, None)]

            for title, grouped_files, direct_difficulty in candidates:
                canonical = metadata.get("canonical_id") or slug(title)
                if not canonical:
                    canonical = slug(grouped_files[0].stem)
                inferred_difficulty = direct_difficulty or next(
                    (part.title() for part in reversed(problem_dir.relative_to(platform_root).parts[:-1])
                     if part.lower() in {"easy", "medium", "hard"}),
                    "Unknown",
                )
                difficulty = metadata.get("difficulty", inferred_difficulty).title()
                if difficulty not in {"Easy", "Medium", "Hard"}:
                    difficulty = inferred_difficulty
                problem_platform = metadata.get("platform", platform_root.name).strip()

                # The canonical ID groups the same named problem across platforms.
                problems.setdefault(canonical, {"title": title, "difficulty": difficulty, "platforms": set()})
                record = problems[canonical]
                record["platforms"].add(problem_platform)
                if record["difficulty"] == "Unknown" and difficulty != "Unknown":
                    record["difficulty"] = difficulty
                platform_problem_keys.add((problem_platform, canonical))

    return problems, platform_problem_keys, total_solutions


def update_problem_solution_lists(roots: list[Path]) -> None:
    start = "<!-- SOLUTION-FILES:START -->"
    end = "<!-- SOLUTION-FILES:END -->"
    pattern = re.compile(re.escape(start) + r".*?" + re.escape(end), re.S)

    for platform_root in roots:
        for problem_dir in {file.parent for file in solution_files(platform_root)}:
            readme = problem_dir / "README.md"
            if not readme.is_file():
                continue
            current = readme.read_text(encoding="utf-8", errors="replace")
            if not pattern.search(current):
                continue
            names = sorted(
                (file.name for file in problem_dir.iterdir()
                 if file.is_file() and file.suffix.lower() in CODE_EXTENSIONS),
                key=lambda name: name.lower(),
            )
            links = "\n".join(f"- [`{name}`](./{name})" for name in names)
            if not links:
                links = "- No solution files found."
            block = f"{start}\n{links}\n{end}"
            updated = pattern.sub(lambda _: block, current)
            if updated != current:
                readme.write_text(updated, encoding="utf-8")


def latest_solution_date() -> str:
    try:
        result = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", *[f"{p.name}/" for p in platform_roots()]],
            cwd=ROOT, check=True, capture_output=True, text=True
        )
        return result.stdout.strip() or "Not available"
    except (subprocess.CalledProcessError, FileNotFoundError):
        return "Not available"


def solution_streak() -> int:
    try:
        result = subprocess.run(
            ["git", "log", "--format=%cs", "--", *[f"{p.name}/" for p in platform_roots()]],
            cwd=ROOT, check=True, capture_output=True, text=True
        )
        days = sorted({date.fromisoformat(line) for line in result.stdout.splitlines() if line.strip()}, reverse=True)
        if not days:
            return 0
        streak = 1
        for previous, current in zip(days, days[1:]):
            if (previous - current).days == 1:
                streak += 1
            else:
                break
        return streak
    except (subprocess.CalledProcessError, FileNotFoundError, ValueError):
        return 0


def render_stats() -> str:
    roots = platform_roots()
    problems, platform_keys, total_solutions = problem_records(roots)
    difficulty_counts = Counter(item["difficulty"] for item in problems.values())
    platform_counts = Counter(platform for platform, _ in platform_keys)

    lines = [
        START,
        "## 📊 Coding Statistics",
        "",
        "### Unique problems by difficulty",
        "",
        "| Difficulty | Unique problems |",
        "|---|---:|",
    ]
    for difficulty in ("Easy", "Medium", "Hard", "Unknown"):
        lines.append(f"| {difficulty} | {difficulty_counts[difficulty]} |")
    lines += [
        f"| **Total unique problems** | **{len(problems)}** |",
        "",
        "### Unique problems by platform",
        "",
        "| Platform | Unique problems |",
        "|---|---:|",
    ]
    for platform, count in sorted(platform_counts.items(), key=lambda item: item[0].lower()):
        lines.append(f"| {platform} | {count} |")
    lines += [
        "",
        "### Solution files",
        "",
        "| Metric | Count |",
        "|---|---:|",
        f"| Total solution files (all languages and approaches) | **{total_solutions}** |",
        "",
        f"- **Current streak:** {solution_streak()} day(s)",
        f"- **Last solution update:** {latest_solution_date()}",
        "",
        "<sub>Automatically recalculated from the solution files in this repository. A problem is deduplicated across platforms by its canonical problem ID, or by normalized title when no canonical ID is provided.</sub>",
        END,
    ]
    return "\n".join(lines)


def update_readme() -> None:
    roots = platform_roots()
    update_problem_solution_lists(roots)
    readme = ROOT / "README.md"
    current = readme.read_text(encoding="utf-8") if readme.exists() else "# Coding Solutions\n"
    generated = render_stats()
    marker_pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)

    if marker_pattern.search(current):
        updated = marker_pattern.sub(lambda _: generated, current)
    else:
        # Remove old standalone stats sections so stale counters do not remain
        # beside the generated tables. All unrelated README sections are kept.
        current = re.sub(
            r"(?ims)^#{2,4}[^\n]*(?:statistics|stats|progress|solved|languages?|repository structure)[^\n]*\n.*?(?=^#{2,4}\s|\Z)",
            "",
            current,
        ).rstrip()
        current = re.sub(r"(?im)^Last updated:.*(?:PushMyCode|auto[- ]synced).*$\n?", "", current).rstrip()
        first_heading = re.search(r"^# .+?$", current, re.M)
        if first_heading:
            insert_at = first_heading.end()
            updated = current[:insert_at] + "\n\n" + generated + current[insert_at:]
        else:
            updated = generated + "\n\n" + current
    readme.write_text(updated.rstrip() + "\n", encoding="utf-8")


if __name__ == "__main__":
    update_readme()
    print("README statistics updated.")
