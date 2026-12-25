# Code-push

**Extension version: `1.8.0`** · Chrome Manifest V3

Save confirmed accepted AlgoMaster DSA submissions to GitHub, filter duplicate implementations, and organize multiple approaches per problem.

## What changed in v1.8.0

- Uploads each accepted solution and its question README together in one atomic Git commit.
- Uses GitHub's Git Data API and retries safely when the target branch changes during a submission.
- Removes the extra `stats-trigger.json` commit; the repository dashboard workflow now runs on solution-file changes and commits only when the root README changes.
- Keeps question README solution-file lists current, including the newly submitted language, in the same submission commit.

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
- v1.8 stores multiple implementations per language (`solution.py`, `solution_1.py`, `solution_2.py`, etc.) instead of overwriting the previous implementation.
- `approaches.json` records each saved implementation, its approach label and duplicate-detection fingerprints. Legacy v1.7 solution files are fingerprinted when first compared.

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

## Build the Python AST parser

Code-push bundles the pinned `py-ast` parser locally; it does not load executable parser code from a remote CDN. Before loading the extension from source, run:

```bash
cd Algomaster-extension
npm install
npm run build
```

The build creates `vendor/python-ast.mjs`, which is generated locally and ignored by Git.

## Install or update

1. Back up the folder currently loaded by Chrome.
2. Prepare the extension folder, including the generated curriculum JSON under `data/`.
3. Open `chrome://extensions` and enable **Developer mode**.
4. Copy the updated extension files into the existing loaded folder. Keep the same folder path so Chrome retains the extension identity and stored GitHub settings.
5. Click **Reload** on the existing extension card.
6. Confirm the extension shows version **1.7.0 (atomic submission commits)**.

If you load the extension from a new folder instead, Chrome may assign a different extension ID; you may need to reconnect GitHub and select the repository again.

## GitHub statistics

The extension keeps per-problem difficulty metadata in each README and its local popup counters. The root repository dashboard is generated separately by `scripts/update_stats.py` after solution files change. It scans the repository to recalculate statistics; it does not modify question-specific READMEs.

## Run the checks

From this folder, run:

```bash
node tests/test-curriculum-parser.js
node tests/test-background-stats.js
node tests/test-python-fingerprints.js
node tests/test-approach-detector.js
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
