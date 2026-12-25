const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../content/page-bridge.js"), "utf8");
function FakeXHR() {}
FakeXHR.prototype.open = function () {};
FakeXHR.prototype.send = function () {};
const windowStub = {
  __PCS_TEST_MODE__: true,
  location: { origin: "https://algomaster.io" },
  fetch: async () => ({}),
  XMLHttpRequest: FakeXHR,
  postMessage() {},
};
const context = { window: windowStub, Request: class Request {}, console };
vm.runInNewContext(source, context);
const classify = windowStub.__PCS_TEST_HOOKS__.classifyRequestBody;

const runPayload = {
  code: "print(1)",
  language: "python",
  problemId: "third-maximum-number",
  testCases: [{ input: "[3,2,1]", output: "1" }],
  type: "lite",
};
const submitPayload = {
  code: "print(1)",
  language: "python",
  problemId: "third-maximum-number",
};

assert.equal(classify(JSON.stringify(runPayload)), "run");
assert.equal(classify(JSON.stringify({ ...runPayload, type: undefined, testCases: [] })), "run");
assert.equal(classify(JSON.stringify(submitPayload)), "submit");
assert.equal(classify(JSON.stringify({ ...submitPayload, type: "future-mode" })), "unknown");
assert.equal(classify("{invalid json"), "unknown");
assert.equal(classify(JSON.stringify({ code: "x", language: "python" })), "unknown");
console.log("Submission request classification: 6 checks passed.");
