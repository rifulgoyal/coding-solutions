const assert = require("node:assert/strict");
const fingerprints = require("../analysis/fingerprints.js");

(async () => {
  const { parse } = await import("../vendor/python-ast.mjs");
  const first = `def calculate(nums):
    total = 10 + 20
    return total
`;
  const reformatted = `# same implementation
def calculate ( nums ):
    total=10+20
    return total

`;
  const differentLogic = `def calculate(nums):
    total = 10 * 20
    return total
`;

  const firstResult = await fingerprints.compute(first, "python", parse);
  const formattedResult = await fingerprints.compute(reformatted, "python", parse);
  const differentResult = await fingerprints.compute(differentLogic, "python", parse);

  assert.equal(firstResult.astStatus, "parsed");
  assert.notEqual(firstResult.exactFingerprint, formattedResult.exactFingerprint,
    "exact fingerprint should include formatting and comments");
  assert.equal(firstResult.astFingerprint, formattedResult.astFingerprint,
    "AST fingerprint should ignore formatting, comments and source positions");
  assert.notEqual(firstResult.astFingerprint, differentResult.astFingerprint,
    "AST fingerprint must preserve meaningful operators");

  const windows = await fingerprints.compute("x = 1\r\ny = 2\r\n", "python", parse);
  const unix = await fingerprints.compute("x = 1\ny = 2\n", "python", parse);
  assert.equal(windows.exactFingerprint, unix.exactFingerprint,
    "saved-source normalization should make line endings consistent");

  const otherLanguage = await fingerprints.compute("let value = 1;", "javascript", parse);
  assert.equal(otherLanguage.astFingerprint, null);
  assert.equal(otherLanguage.astStatus, "unsupported-language");

  const invalid = await fingerprints.compute("def broken(:", "python", parse);
  assert.equal(invalid.astFingerprint, null);
  assert.equal(invalid.astStatus, "parse-error");
  assert.ok(invalid.exactFingerprint);

  console.log("Python fingerprints: 7 checks passed.");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
