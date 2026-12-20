# Contributing to Push-code-Solutions

Thanks for helping improve this Chrome extension.

## Development setup

1. Fork or clone [coding-solutions](https://github.com/rifulgoyal/coding-solutions).
2. Open `Algomaster-extension/` in your editor.
3. Visit `chrome://extensions`, enable **Developer mode**, and choose **Load unpacked**.
4. Select the `Algomaster-extension` folder.
5. After editing code, use **Reload** on the extension card.

The extension uses plain JavaScript and Chrome Manifest V3. There is no build step.

## Before opening a pull request

Run the checks from `Algomaster-extension/`:

```bash
node tests/test-curriculum-parser.js
node tests/test-background-stats.js
node tests/test-background-sync.js
node tests/test-submission-queue.js
node tests/test-release-metadata.js
```

For curriculum-related changes, test with the extracted
`data/algomaster-curriculum-extraction.json` file. Do not add problem-specific
topic fallbacks or infer a topic from page text; the static curriculum map is
the source of truth.

Keep changes focused, preserve existing GitHub sync behavior, and update the
README when user-facing behavior changes.
