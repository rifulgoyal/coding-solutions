#!/usr/bin/env python3
"""Move known legacy AlgoMaster problems into their official course chapters.

Dry-run by default. Run from the coding-solutions repository root:
    python scripts/migrate_algomaster_paths.py
    python scripts/migrate_algomaster_paths.py --apply
"""

import argparse
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = ROOT / "AlgoMaster" / "other"

# Values are taken from the current AlgoMaster course outline, not guessed
# from generic keyword matching. Only these three existing problems are moved.
MAPPINGS = {
    "max-consecutive-ones": {
        "title": "Max Consecutive Ones",
        "main_topic": "Arrays and Strings Basics",
        "phase": "Phase 1: Array and String Patterns",
        "category": "Traversal and Counting",
        "pattern": "Traversal and Counting",
        "algomaster_url": "https://algomaster.io/learn/dsa/max-consecutive-ones",
        "original_url": "https://leetcode.com/problems/max-consecutive-ones/description/",
    },
    "length-of-last-word": {
        "title": "Length of Last Word",
        "main_topic": "Arrays and Strings Basics",
        "phase": "Phase 1: Array and String Patterns",
        "category": "Traversal and Counting",
        "pattern": "Traversal and Counting",
        "algomaster_url": "https://algomaster.io/learn/dsa/length-of-last-word",
        "original_url": "https://leetcode.com/problems/length-of-last-word/description/",
    },
    "swap-two-numbers": {
        "title": "Swap Two Numbers",
        "main_topic": "Beginner On-Ramp",
        "phase": "Phase 0.5: Programming Basics",
        "category": "Variables, I/O and Operators",
        "pattern": "Variables, I/O and Operators",
        "algomaster_url": "https://algomaster.io/learn/dsa/swap-two-numbers",
        "original_url": "",
    },
}
CODE_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".java", ".c", ".h", ".cpp",
    ".cc", ".hpp", ".cs", ".go", ".rs", ".rb", ".swift", ".kt", ".kts",
    ".php", ".scala", ".dart", ".r", ".sql"
}


def slug(value: str) -> str:
    import re
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def render_problem_readme(problem_dir: Path, slug_value: str, metadata: dict, difficulty: str) -> str:
    solution_files = sorted(
        file.name for file in problem_dir.iterdir()
        if file.is_file() and file.suffix.lower() in CODE_EXTENSIONS
    )
    solution_links = "\n".join(f"- [`{name}`](./{name})" for name in solution_files)
    if not solution_links:
        solution_links = "- No solution files detected in this folder."

    original = f"[Open original problem]({metadata['original_url']})" if metadata["original_url"] else "Not available"
    return f'''<div align="center">

# {metadata['title']}

**AlgoMaster · {difficulty}**

{original} · [AlgoMaster page]({metadata['algomaster_url']})

</div>

> Problem folder organised using the official AlgoMaster curriculum chapter.

## 🧭 Curriculum metadata

| Field | Value |
|---|---|
| **Platform** | AlgoMaster |
| **Platform problem ID** | `{slug_value}` |
| **Canonical problem ID** | `{slug_value}` |
| **Difficulty** | {difficulty} |
| **Main topic** | {metadata['main_topic']} |
| **Phase** | {metadata['phase']} |
| **Category** | {metadata['category']} |
| **Curriculum pattern** | {metadata['pattern']} |
| **Classification status** | Verified from course outline |
| **AlgoMaster page** | [Open problem]({metadata['algomaster_url']}) |
| **Original problem** | {original} |

## 📝 Problem statement

See the official [AlgoMaster problem statement]({metadata['algomaster_url']}).

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
{solution_links}
<!-- SOLUTION-FILES:END -->

---

*Organised by the coding-solutions repository migration script.*
'''


def find_existing_problem_dirs(source_root: Path, slug_value: str) -> list[Path]:
    if not source_root.exists():
        return []
    return sorted(
        (path for path in source_root.rglob(slug_value) if path.is_dir()),
        key=lambda path: len(path.parts),
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Move folders and rebuild their problem READMEs.")
    args = parser.parse_args()

    found_any = False
    for slug_value, metadata in MAPPINGS.items():
        for source in find_existing_problem_dirs(SOURCE_ROOT, slug_value):
            found_any = True
            difficulty = source.parent.name.title()
            if difficulty not in {"Easy", "Medium", "Hard"}:
                difficulty = "Unknown"
            destination = ROOT / "AlgoMaster" / slug(metadata["main_topic"]) / difficulty / slug_value

            if destination.exists():
                print(f"SKIP (destination already exists): {destination.relative_to(ROOT)}")
                continue

            action = "MOVE" if args.apply else "WOULD MOVE"
            print(f"{action}: {source.relative_to(ROOT)} -> {destination.relative_to(ROOT)}")
            if not args.apply:
                continue

            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(source), str(destination))
            (destination / "README.md").write_text(
                render_problem_readme(destination, slug_value, metadata, difficulty),
                encoding="utf-8"
            )
            print(f"UPDATED: {(destination / 'README.md').relative_to(ROOT)}")

    if not found_any:
        print("No matching legacy problem folders were found under AlgoMaster/other.")
    elif not args.apply:
        print("\nDry run only. No files were moved or edited. Re-run with --apply to apply these changes.")


if __name__ == "__main__":
    main()
