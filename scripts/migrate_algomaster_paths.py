#!/usr/bin/env python3
"""Move legacy AlgoMaster folders from MainTopic/Difficulty/Problem to
MainTopic/Subtopic/Problem using the static curriculum JSON.

Dry-run by default. Run from the coding-solutions repository root:
    python scripts/migrate_algomaster_paths.py
    python scripts/migrate_algomaster_paths.py --apply
"""

import argparse
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALGOMASTER_ROOT = ROOT / "AlgoMaster"
CURRICULUM_FILE = ROOT / "Algomaster-extension" / "data" / "algomaster-curriculum-extraction.json"
DIFFICULTIES = {"easy", "medium", "hard", "unknown"}


def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", str(value or "").lower()).strip("-")


def markdown_cell(value: str) -> str:
    return re.sub(r"[\r\n]+", " ", str(value or "")).replace("|", r"\|").strip()


def read_metadata(readme: Path) -> dict:
    text = readme.read_text(encoding="utf-8", errors="replace")
    result = {}
    for label, key in (
        ("Platform problem ID", "problem_id"),
        ("Canonical problem ID", "canonical_id"),
        ("Difficulty", "difficulty"),
    ):
        match = re.search(
            rf"^\|\s*\*\*{re.escape(label)}\*\*\s*\|\s*(.*?)\s*\|\s*$",
            text,
            re.M | re.I,
        )
        if match:
            result[key] = re.sub(r"[`*_]", "", match.group(1)).strip()
    return result


def set_table_row(text: str, label: str, value: str, after: str) -> str:
    row = f"| **{label}** | {markdown_cell(value)} |"
    pattern = re.compile(
        rf"^\|\s*\*\*{re.escape(label)}\*\*\s*\|.*$",
        re.M | re.I,
    )
    if pattern.search(text):
        return pattern.sub(lambda _: row, text, count=1)

    anchor = re.search(
        rf"^\|\s*\*\*{re.escape(after)}\*\*\s*\|.*$",
        text,
        re.M | re.I,
    )
    if anchor:
        return text[:anchor.end()] + "\n" + row + text[anchor.end():]

    table_header = re.search(r"^\|\s*Field\s*\|\s*Value\s*\|\s*$", text, re.M | re.I)
    if table_header:
        separator_end = text.find("\n", table_header.end())
        if separator_end >= 0:
            return text[:separator_end + 1] + row + "\n" + text[separator_end + 1:]

    block = (
        "\n\n## Curriculum metadata\n\n"
        "| Field | Value |\n|---|---|\n"
        f"{row}\n"
    )
    return text.rstrip() + block


def update_problem_readme(problem_dir: Path, problem: dict | None, difficulty: str) -> None:
    readme = problem_dir / "README.md"
    if not readme.is_file():
        return

    main_topic = str(problem.get("mainTopic") or "Uncategorized") if problem else "Uncategorized"
    subtopic = str(problem.get("subtopic") or "") if problem else ""
    phase = str(problem.get("phase") or "") if problem else ""
    status = "Mapped" if problem and problem.get("mainTopic") else "Needs review"
    source = "curriculum-json" if status == "Mapped" else "unmapped"
    subtopic_value = subtopic or (
        "General (no named subtopic)" if status == "Mapped" else "General (needs review)"
    )

    text = readme.read_text(encoding="utf-8", errors="replace")
    text = re.sub(
        r"^\|\s*\*\*(?:Category|Curriculum pattern)\*\*\s*\|.*\n?",
        "",
        text,
        flags=re.M | re.I,
    )
    text = set_table_row(text, "Difficulty", difficulty or "Unknown", "Canonical problem ID")
    text = set_table_row(text, "Main topic", main_topic, "Difficulty")
    text = set_table_row(text, "Subtopic", subtopic_value, "Main topic")
    text = set_table_row(text, "Phase", phase or "Not mapped", "Subtopic")
    text = set_table_row(text, "Classification status", status, "Phase")
    text = set_table_row(text, "Classification source", source, "Classification status")
    readme.write_text(text.rstrip() + "\n", encoding="utf-8")


def load_curriculum() -> dict:
    if not CURRICULUM_FILE.is_file():
        raise SystemExit(f"Curriculum file not found: {CURRICULUM_FILE}")
    data = json.loads(CURRICULUM_FILE.read_text(encoding="utf-8"))
    problems = data.get("problems")
    if not isinstance(problems, dict) or not problems:
        raise SystemExit(
            "Curriculum JSON has no problems mapping. Run the browser-console extractor and replace the template first."
        )
    return problems


def legacy_problem_dirs():
    if not ALGOMASTER_ROOT.is_dir():
        return []
    found = []
    for difficulty_dir in ALGOMASTER_ROOT.rglob("*"):
        if not difficulty_dir.is_dir() or difficulty_dir.name.lower() not in DIFFICULTIES:
            continue
        for problem_dir in difficulty_dir.iterdir():
            if problem_dir.is_dir() and (problem_dir / "README.md").is_file():
                found.append(problem_dir)
    return sorted(found, key=lambda path: str(path).lower())


def migrate(apply: bool) -> None:
    curriculum = load_curriculum()
    sources = legacy_problem_dirs()
    if not sources:
        print("No legacy AlgoMaster/<topic>/<difficulty>/<problem> folders found.")
        return

    moved = 0
    needs_review = 0
    skipped = 0

    for source in sources:
        metadata = read_metadata(source / "README.md")
        problem_slug = slug(metadata.get("canonical_id") or metadata.get("problem_id") or source.name)
        problem = curriculum.get(problem_slug)
        if not problem or not problem.get("mainTopic"):
            problem = None
            main_topic = "Uncategorized"
            subtopic = "General"
            needs_review += 1
        else:
            main_topic = str(problem["mainTopic"])
            subtopic = str(problem.get("subtopic") or "General")

        difficulty = metadata.get("difficulty") or source.parent.name.title()
        if difficulty.lower() not in DIFFICULTIES:
            difficulty = "Unknown"
        destination = ALGOMASTER_ROOT / slug(main_topic) / slug(subtopic) / problem_slug

        if destination == source:
            skipped += 1
            continue
        if destination.exists():
            print(f"SKIP (destination already exists): {destination.relative_to(ROOT)}")
            skipped += 1
            continue

        action = "MOVE" if apply else "WOULD MOVE"
        status = "mapped" if problem else "needs review"
        print(f"{action} [{status}]: {source.relative_to(ROOT)} -> {destination.relative_to(ROOT)}")
        if not apply:
            continue

        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(source), str(destination))
        update_problem_readme(destination, problem, difficulty)
        moved += 1

    if apply:
        print(f"\nMigration complete: {moved} moved, {needs_review} need review, {skipped} skipped.")
    else:
        print(f"\nDry run only: {len(sources) - skipped} would move, {needs_review} need review, {skipped} skipped.")
        print("No files were changed. Re-run with --apply after reviewing the paths.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Move folders and update README curriculum metadata.")
    args = parser.parse_args()
    migrate(args.apply)


if __name__ == "__main__":
    main()
