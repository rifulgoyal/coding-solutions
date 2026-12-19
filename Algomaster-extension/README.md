# Push-code-Solutions (AM v1.5.0)

**Extension version: `1.5.0`** · Chrome Manifest V3

Automatically sync accepted AlgoMaster submissions to your existing GitHub coding-solutions repository.

## What changed in v1.5.0

- Reads the actual AlgoMaster course outline: **Phase → Main topic/chapter → Curriculum pattern**.
- Uses only the main topic/chapter as the folder level; phase and pattern stay in the problem README.
- Includes known curriculum fallbacks for Max Consecutive Ones, Length of Last Word and Swap Two Numbers.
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

## Correct curriculum fields

The current course outline classifies Max Consecutive Ones and Length of Last Word under the same chapter and pattern:

| Field | Value |
|---|---|
| Phase | Phase 1: Array and String Patterns |
| Main topic / chapter | Arrays and Strings Basics |
| Curriculum pattern | Traversal and Counting |

Swap Two Numbers is under **Phase 0.5: Programming Basics → Beginner On-Ramp → Variables, I/O and Operators**. The phase and pattern are metadata only; they are not extra folder levels.

## Install or update

1. Back up the currently loaded extension folder, then extract this ZIP.
2. Open `chrome://extensions` and enable **Developer mode**.
3. **Recommended update:** copy the contents of the extracted `Push-code-Solutions` folder over the folder that Chrome already loads. Keep the old folder path and extension entry so Chrome keeps the same extension identity and stored GitHub settings.
4. Click **Reload** on the existing extension card.
5. Confirm that the extension is named **Push-code-Solutions (AM v1.4.0)** and shows version **1.5.0 (problem identity and README improvements)** in its details.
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
