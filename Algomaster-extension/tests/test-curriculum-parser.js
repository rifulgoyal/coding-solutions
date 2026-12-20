const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../content/algomaster.js"), "utf8");
const curriculum = {
  schemaVersion: 1,
  problems: {
    "max-consecutive-ones": {
      phase: "Phase 1: Array and String Patterns",
      mainTopic: "Arrays and Strings Basics",
      subtopic: "Traversal and Counting",
      difficulty: "Easy",
      subtopicSource: "sidebar-heading"
    },
    "problem-without-subtopic": {
      phase: "Phase 2: Linear Data Structures",
      mainTopic: "Stacks",
      subtopic: null,
      difficulty: "Medium",
      subtopicSource: "general-fallback"
    }
  }
};

let fetchCount = 0;
const windowStub = { __PCS_TEST_MODE__: true, addEventListener() {} };
const documentStub = {
  body: { innerText: "Hard" },
  querySelector(selector) {
    if (selector === "main header") return { innerText: "Medium" };
    return null;
  },
  querySelectorAll() { return []; }
};
const context = {
  window: windowStub,
  document: documentStub,
  location: {
    origin: "https://algomaster.io",
    pathname: "/learn/dsa/max-consecutive-ones"
  },
  chrome: { runtime: { getURL: file => "chrome-extension://test/" + file } },
  fetch: async url => {
    fetchCount++;
    assert.equal(url, "chrome-extension://test/data/algomaster-curriculum-extraction.json");
    return { ok: true, status: 200, json: async () => curriculum };
  },
  console: { info() {}, warn() {}, error() {} },
  URL,
  setTimeout,
  Promise
};

vm.runInNewContext(source, context);
const { getCurriculumMetadata, loadCurriculumData } = windowStub.__PCS_TEST_HOOKS__;

(async () => {
  const mapped = await getCurriculumMetadata("max-consecutive-ones");
  assert.equal(mapped.classificationStatus, "mapped");
  assert.equal(mapped.classificationSource, "curriculum-json");
  assert.equal(mapped.phase, "Phase 1: Array and String Patterns");
  assert.equal(mapped.mainTopic, "Arrays and Strings Basics");
  assert.equal(mapped.subtopic, "Traversal and Counting");
  assert.equal(mapped.difficulty, "Easy");

  const noSubtopic = await getCurriculumMetadata("problem-without-subtopic");
  assert.equal(noSubtopic.classificationStatus, "mapped");
  assert.equal(noSubtopic.mainTopic, "Stacks");
  assert.equal(noSubtopic.subtopic, "");
  assert.equal(noSubtopic.difficulty, "Medium");
  assert.equal(noSubtopic.subtopicSource, "general-fallback");

  const unknown = await getCurriculumMetadata("not-in-curriculum");
  assert.equal(unknown.classificationStatus, "needs-review");
  assert.equal(unknown.classificationSource, "unmapped");
  assert.equal(unknown.mainTopic, "");
  assert.equal(unknown.subtopic, "");

  await loadCurriculumData();
  assert.equal(fetchCount, 1, "the static curriculum JSON should be fetched once and cached");
  assert.equal(source.includes("getMainTopicFromCourseNavigation"), false);
  console.log("AlgoMaster static curriculum mapping: 16 checks passed.");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
