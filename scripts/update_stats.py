#!/usr/bin/env python3
"""Generate the coding-solutions README dashboard from repository contents."""

from collections import Counter, defaultdict
from datetime import date, timedelta
from html import escape
from pathlib import Path
from urllib.parse import quote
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
IGNORED_DIRS = {
    ".git", ".github", ".vscode", ".idea", "node_modules", "scripts",
    "assets", "docs", "dist", "build", "__pycache__", "venv", ".venv"
}
DIFFICULTIES = {"easy": "Easy", "medium": "Medium", "hard": "Hard"}
GENERIC_STEMS = {"solution", "main", "index", "answer", "program", "code"}
PLATFORM_NAMES = {
    "algomaster": "AlgoMaster",
    "codechef": "CodeChef",
    "leetcode": "LeetCode",
    "hackerrank": "HackerRank",
    "gfg": "GeeksforGeeks",
    "geeksforgeeks": "GeeksforGeeks",
}
LANGUAGE_NAMES = {
    ".py": "Python", ".js": "JavaScript", ".jsx": "JavaScript (React)",
    ".ts": "TypeScript", ".tsx": "TypeScript (React)", ".java": "Java",
    ".c": "C", ".h": "C/C++ Header", ".cpp": "C++", ".cc": "C++",
    ".hpp": "C++ Header", ".cs": "C#", ".go": "Go", ".rs": "Rust",
    ".rb": "Ruby", ".swift": "Swift", ".kt": "Kotlin", ".kts": "Kotlin",
    ".php": "PHP", ".scala": "Scala", ".dart": "Dart", ".r": "R",
    ".sql": "SQL",
}


def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", str(value).lower()).strip("-")


def display_platform(value: str) -> str:
    value = str(value or "Unknown").strip()
    return PLATFORM_NAMES.get(value.lower(), value.replace("_", " ").title())


def clean_cell(value: str) -> str:
    return re.sub(r"[`*_]", "", value or "").strip()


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
        match = re.search(
            rf"^\|\s*\*\*{re.escape(label)}\*\*\s*\|\s*(.*?)\s*\|\s*$",
            text, re.M | re.I
        )
        if match:
            result[key] = clean_cell(match.group(1))
    return result


def iter_solution_files(platform_root: Path) -> list[Path]:
    files = []
    for path in platform_root.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in CODE_EXTENSIONS:
            continue
        relative_parts = path.relative_to(ROOT).parts
        if any(part in IGNORED_DIRS or part.startswith(".") for part in relative_parts):
            continue
        files.append(path)
    return files


def platform_roots() -> list[Path]:
    if not ROOT.exists():
        return []
    roots = []
    for path in sorted(ROOT.iterdir(), key=lambda item: item.name.lower()):
        if not path.is_dir() or path.name.startswith(".") or path.name in IGNORED_DIRS:
            continue
        if iter_solution_files(path):
            roots.append(path)
    return roots


def infer_difficulty(problem_dir: Path, platform_root: Path) -> str:
    for part in reversed(problem_dir.relative_to(platform_root).parts):
        if part.lower() in DIFFICULTIES:
            return DIFFICULTIES[part.lower()]
    return "Unknown"


def flat_directory_groups(files: list[Path], platform_root: Path, directory: Path):
    """Treat named files in a flat platform/difficulty directory as problems.

    Files with the same stem (for example two-sum.py and two-sum.java) are one
    problem. Generic solution/main filenames in the same directory are grouped
    together because their problem title cannot be recovered from the filename.
    """
    grouped = defaultdict(list)
    for file in files:
        stem = slug(file.stem)
        generic = stem in GENERIC_STEMS or bool(re.fullmatch(r"(?:solution|main|answer|program|code)-?\d*", stem))
        key = "__generic__" if generic else stem
        grouped[key].append(file)

    result = []
    for key, group in grouped.items():
        if key == "__generic__":
            parent = directory.parent.name if directory != platform_root else platform_root.name
            title = f"{parent} solutions"
        else:
            title = group[0].stem.replace("-", " ").replace("_", " ").title()
        result.append((title, group, infer_difficulty(directory, platform_root)))
    return result


def problem_records(roots: list[Path]):
    """Return unique questions, per-platform questions, file and language totals."""
    problems = {}
    platform_problem_keys = set()
    total_solutions = 0
    language_counts = Counter()

    for platform_root in roots:
        files_by_dir = defaultdict(list)
        files = iter_solution_files(platform_root)
        total_solutions += len(files)
        for file in files:
            files_by_dir[file.parent].append(file)
            language_counts[LANGUAGE_NAMES.get(file.suffix.lower(), file.suffix[1:].upper())] += 1

        for problem_dir, problem_files in files_by_dir.items():
            metadata = read_metadata(problem_dir)
            is_flat = problem_dir == platform_root or problem_dir.name.lower() in DIFFICULTIES
            if is_flat and not metadata:
                candidates = flat_directory_groups(problem_files, platform_root, problem_dir)
            else:
                title = metadata.get("title") or problem_dir.name.replace("-", " ").replace("_", " ").title()
                candidates = [(title, problem_files, infer_difficulty(problem_dir, platform_root))]

            for title, grouped_files, path_difficulty in candidates:
                canonical_value = metadata.get("canonical_id") or slug(title)
                canonical = slug(canonical_value) or slug(grouped_files[0].stem)
                difficulty = (metadata.get("difficulty") or path_difficulty or "Unknown").title()
                if difficulty not in {"Easy", "Medium", "Hard"}:
                    difficulty = path_difficulty
                platform = display_platform(metadata.get("platform") or platform_root.name)

                record = problems.setdefault(canonical, {
                    "title": title,
                    "difficulty": "Unknown",
                    "platforms": set(),
                })
                record["platforms"].add(platform)
                if record["difficulty"] == "Unknown" and difficulty != "Unknown":
                    record["difficulty"] = difficulty
                platform_problem_keys.add((platform, canonical))

    return problems, platform_problem_keys, total_solutions, language_counts


def update_problem_solution_lists(roots: list[Path]) -> None:
    start = "<!-- SOLUTION-FILES:START -->"
    end = "<!-- SOLUTION-FILES:END -->"
    pattern = re.compile(re.escape(start) + r".*?" + re.escape(end), re.S)

    for platform_root in roots:
        files = iter_solution_files(platform_root)
        problem_dirs = {file.parent for file in files}
        for problem_dir in problem_dirs:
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
            block = f"{start}\n{links or '- No solution files found.'}\n{end}"
            updated = pattern.sub(lambda _: block, current)
            if updated != current:
                readme.write_text(updated, encoding="utf-8")


def git_solution_dates() -> list[date]:
    roots = platform_roots()
    if not roots:
        return []
    # Count only added/modified source files. README-only dashboard commits and
    # path-only migrations must not artificially extend the solving streak.
    pathspecs = [
        f":(glob){root.name}/**/*{extension}"
        for root in roots
        for extension in sorted(CODE_EXTENSIONS)
    ]
    try:
        result = subprocess.run(
            ["git", "log", "--format=%cs", "--diff-filter=AM", "--", *pathspecs],
            cwd=ROOT, check=True, capture_output=True, text=True
        )
    except (subprocess.CalledProcessError, FileNotFoundError):
        return []
    dates = set()
    for line in result.stdout.splitlines():
        try:
            dates.add(date.fromisoformat(line.strip()))
        except ValueError:
            continue
    return sorted(dates, reverse=True)


def latest_solution_date(dates: list[date] | None = None) -> str:
    dates = git_solution_dates() if dates is None else dates
    return dates[0].isoformat() if dates else "Not available"


def solution_streak(dates: list[date] | None = None, today: date | None = None) -> int:
    dates = git_solution_dates() if dates is None else dates
    if not dates:
        return 0
    today = today or date.today()
    if dates[0] not in {today, today - timedelta(days=1)}:
        return 0
    streak = 1
    for previous, current in zip(dates, dates[1:]):
        if (previous - current).days != 1:
            break
        streak += 1
    return streak


def shield(label: str, value: str | int, color: str) -> str:
    left = quote(str(label), safe="-._")
    right = quote(str(value), safe="-._")
    return (
        f'<img src="https://img.shields.io/badge/{left}-{right}-{color}?style=for-the-badge" '
        f'alt="{escape(str(label))}: {escape(str(value))}">'
    )


def progress_bar(value: int, total: int, width: int = 14) -> str:
    percentage = round(value * 100 / total) if total else 0
    filled = round(width * percentage / 100)
    return f"`{'█' * filled}{'░' * (width - filled)}` **{percentage}%**"


def render_stats() -> str:
    roots = platform_roots()
    problems, platform_keys, total_solutions, language_counts = problem_records(roots)
    difficulty_counts = Counter(item["difficulty"] for item in problems.values())
    platform_counts = Counter(platform for platform, _ in platform_keys)
    platform_directories = {display_platform(root.name): root.name for root in roots}
    platform_total = len(platform_keys)
    dates = git_solution_dates()
    streak = solution_streak(dates)
    last_update = latest_solution_date(dates)
    unique_total = len(problems)

    lines = [
        START,
        '<div align="center">',
        "",
        "<table>",
        "<tr>",
        f'<td align="center">{shield("Unique Problems", unique_total, "2563eb")}<br><sub>Across all platforms</sub></td>',
        f'<td align="center">{shield("Solution Files", total_solutions, "7c3aed")}<br><sub>Languages + approaches</sub></td>',
        f'<td align="center">{shield("Current Streak", streak, "ea580c")}<br><sub>Consecutive days</sub></td>',
        "</tr>",
        "</table>",
        "",
        f"<sub>📅 Last solution update: **{last_update}**</sub>",
        "",
        "</div>",
        "",
        "### 🎯 Unique questions by difficulty",
        "",
        "| Difficulty | Unique questions | Share of all questions |",
        "|:---|---:|:---|",
    ]
    for label, icon in (("Easy", "🟢"), ("Medium", "🟡"), ("Hard", "🔴"), ("Unknown", "⚪")):
        count = difficulty_counts[label]
        lines.append(f"| {icon} **{label}** | **{count}** | {progress_bar(count, unique_total)} |")
    lines.append(f"| **Total** | **{unique_total}** | **{'100%' if unique_total else '—'}** |")
    lines += [
        "",
        "### 🌐 Unique questions by platform",
        "",
        "| Platform | Unique questions | Share of all platform entries |",
        "|:---|---:|:---|",
    ]
    if platform_counts:
        for platform, count in sorted(platform_counts.items(), key=lambda item: item[0].lower()):
            directory = quote(platform_directories[platform], safe="-._")
            platform_link = f"[**{escape(platform)}**](./{directory}/)"
            lines.append(f"| {platform_link} | **{count}** | {progress_bar(count, platform_total)} |")
    else:
        lines.append("| _No platforms detected yet_ | **0** | — |")

    lines += [
        "",
        "### 💻 Solution files by language",
        "",
        "| Language | Files |",
        "|:---|---:|",
    ]
    if language_counts:
        for language, count in sorted(language_counts.items(), key=lambda item: item[0].lower()):
            lines.append(f"| **{escape(language)}** | **{count}** |")
    else:
        lines.append("| _No solution files detected yet_ | **0** |")

    lines += [
        "",
        "<sub>One question counts once across platforms by `Canonical problem ID`, or by normalized title when no canonical ID is set. Every source file counts as one solution file; numbered alternative approaches count separately.</sub>",
        END,
    ]
    return "\n".join(lines)


def update_readme() -> None:
    readme = ROOT / "README.md"
    if not readme.is_file():
        raise SystemExit("README.md was not found. Add the dashboard README template first.")

    current = readme.read_text(encoding="utf-8")
    if current.count(START) != 1 or current.count(END) != 1 or current.index(START) > current.index(END):
        raise SystemExit(
            "README.md must contain exactly one CODING-STATS:START and CODING-STATS:END marker. "
            "No files were changed. Restore the provided README template and retry."
        )

    update_problem_solution_lists(platform_roots())
    generated = render_stats()
    pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)
    updated = pattern.sub(lambda _: generated, current)
    if updated != current:
        readme.write_text(updated.rstrip() + "\n", encoding="utf-8")


if __name__ == "__main__":
    update_readme()
    print("Coding-solutions dashboard updated from repository files.")
