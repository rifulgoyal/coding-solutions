# Push-code-Solutions (AM v1.5.3)

**Extension version: `1.5.3`** · Chrome Manifest V3

Automatically sync accepted AlgoMaster submissions to your existing GitHub coding-solutions repository.

## What changed in v1.5.3

- Reads the main topic from the chapter wrapper that contains the current problem link.
- Uses the title span inside the wrapper's bold chapter heading button.
- Does not assume chapter titles contain numbers or counters in the visible text.

## What changed in v1.5.0

- Uses the AlgoMaster course chapter as the topic-level folder.
- Uses the same navigation-based detection for every problem; no problem-specific chapter mappings are required.
- Keeps the problem statement and examples, and stops before the learning article instead of removing a parent container.
- Serializes GitHub writes across tabs and retries SHA conflicts.
- Counts unique problem URL slugs in the popup, so different questions never collapse just because AlgoMaster reuses an API identifier. The first v1.5.0 run resets the old local counters.
- Displays the exact extension version in `chrome://extensions`, the popup and `VERSION.txt`.

## Folder structure

```text
AlgoMaster/
└── arrays-and-strings-basics/     # AlgoMaster chapter / main topic
    └── Easy/
        └── max-consecutive-ones/
            ├── README.md
            └── solution.py          # submitted code only
```

The extension writes a single primary file per language (`solution.py`, `solution.java`, etc.). For additional approaches, keep files such as `solution-2.py` and `solution-3.py`; the generated README links all of them. A normal accepted resubmission updates the primary file for that language.

## Folder classification

The folder topic is the chapter section containing the current problem in the AlgoMaster course outline.

| Field | Value |
|---|---|
| Main topic | Arrays and Strings Basics |
| Problem | Longest Common Prefix |

Intermediate labels such as **Traversal and Counting** are ignored.

## Install or update

1. Back up the currently loaded extension folder, then extract this ZIP.
2. Open `chrome://extensions` and enable **Developer mode**.
3. **Recommended update:** copy the contents of the extracted `Push-code-Solutions` folder over the folder that Chrome already loads. Keep the old folder path and extension entry so Chrome keeps the same extension identity and stored GitHub settings.
4. Click **Reload** on the existing extension card.
5. Confirm that the extension is named **Push-code-Solutions (AM v1.5.3)** and shows version **1.5.3 (chapter wrapper detection)** in its details.
6. If you load it from a completely new folder instead, Chrome may assign a different extension ID; you may need to reconnect your GitHub token and select the repository again.

## GitHub statistics files

The root README dashboard and the one-time folder migration are maintained separately. Use the **Coding-Solutions-Dashboard-v3.0** package and install its files into the root of your coding-solutions repository—not into Chrome's extension folder.

## Run the built-in checks

With Node.js installed, run the test files from this folder:

```bash
node tests/test-curriculum-parser.js
node tests/test-background-stats.js
node tests/test-background-sync.js
node tests/test-submission-queue.js
node tests/test-release-metadata.js
```

## Scope

- Only AlgoMaster DSA pages under `/learn/dsa/` are monitored.
- Only accepted submissions are synced.
- The extension does not submit code to AlgoMaster; it observes the accepted response and stores the request's submitted source.
- GitHub credentials remain in Chrome extension local storage.
