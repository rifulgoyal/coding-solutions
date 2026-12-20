# Code-push

**Extension version: `1.6.0`** · Chrome Manifest V3

Automatically sync accepted AlgoMaster DSA submissions to your GitHub coding-solutions repository.

## What changed in v1.6.0

- Replaces runtime sidebar inference and problem-specific fallbacks with a static curriculum JSON lookup by problem URL slug.
- Stores each problem under **Main Topic → Subtopic → Problem**.
- Keeps difficulty and phase in the problem README; neither is a folder level.
- Keeps unique problem-slug tracking, dashboard counters, serialized GitHub uploads, SHA-conflict retries, and improved problem-statement extraction.
- Unknown slugs are marked **Needs review** instead of being guessed into a topic.

## Folder structure

```text
AlgoMaster/
└── arrays-and-strings-basics/
    └── traversal-and-counting/
        └── max-consecutive-ones/
            ├── README.md
            └── solution.py
```

- A problem without an official subtopic is stored under `General`.
- Difficulty is shown in the problem README and continues to feed the Easy / Medium / Hard counters.
- The extension writes one primary file per language (`solution.py`, `solution.java`, etc.). Numbered alternatives such as `solution-2.py` are preserved and linked from the README.
- An accepted resubmission updates the primary file for that language.

## Curriculum data setup

The extension does not inspect the live sidebar to classify a submitted problem. It looks up the problem's AlgoMaster URL slug in:

`data/algomaster-curriculum-extraction.json`

To create this file:

1. Open the AlgoMaster DSA course page.
2. Expand all main topics and all **Practice Problems** sections.
3. Open DevTools → **Console**.
4. Paste and run the supplied `algomaster-curriculum-extractor.js` browser-console script.
5. Move the downloaded `algomaster-curriculum-extraction.json` into this extension's `data/` folder, replacing the empty template.

The extractor validates the sidebar before downloading. It reports duplicate slugs, collapsed sections, unknown difficulty colors, and problems without a named subtopic. The last group is assigned to `General`; the original subtopic remains empty in the JSON.

If a submitted slug is absent from the JSON, the solution is still synced to `AlgoMaster/Uncategorized/General/<problem-slug>`. Its README is marked **Needs review**, and the extension displays a warning. It will not infer a replacement topic from page text.

## Install or update

1. Back up the folder currently loaded by Chrome.
2. Prepare the extension folder, including the generated curriculum JSON under `data/`.
3. Open `chrome://extensions` and enable **Developer mode**.
4. Copy the updated extension files into the existing loaded folder. Keep the same folder path so Chrome retains the extension identity and stored GitHub settings.
5. Click **Reload** on the existing extension card.
6. Confirm the extension shows version **1.6.0 (static curriculum mapping and subtopic folders)**.

If you load the extension from a new folder instead, Chrome may assign a different extension ID; you may need to reconnect GitHub and select the repository again.

## GitHub statistics

The extension keeps per-problem difficulty metadata in each README and its local popup counters. The root repository dashboard is generated separately by `scripts/update_stats.py`. It reads the README's **Difficulty** and canonical problem ID fields, so the removal of difficulty folders does not remove difficulty counts.

## Run the checks

From this folder, run:

```bash
node tests/test-curriculum-parser.js
node tests/test-background-stats.js
node tests/test-background-sync.js
node tests/test-submission-queue.js
node tests/test-release-metadata.js
```

## License

Code-push is released under the MIT License. See [LICENSE](./LICENSE).

## Scope

- Only AlgoMaster DSA pages under `/learn/dsa/` are monitored.
- Only accepted submissions are synced.
- The extension observes accepted submission responses; it does not submit code to AlgoMaster.
- GitHub credentials remain in Chrome extension local storage.
