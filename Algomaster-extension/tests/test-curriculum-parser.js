const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync(
  require("node:path").join(__dirname, "../content/algomaster.js"),
  "utf8"
);
const windowStub = {
  __PCS_TEST_MODE__: true,
  addEventListener() {},
};
const context = {
  window: windowStub,
  document: { querySelectorAll: () => [], querySelector: () => null, title: "" },
  location: { origin: "https://algomaster.io", pathname: "/learn/dsa/max-consecutive-ones" },
  console,
  URL,
  setTimeout,
  chrome: {},
};
vm.runInNewContext(source, context);
const { parseCurriculumLines: parse, getCurriculumMetadata, getProblemTitle } = windowStub.__PCS_TEST_HOOKS__;

const phaseOneLines = [
  "Data Structures and Algorithms",
  "Phase 0: Start Here",
  "01.Introduction to DSA 0/3",
  "Phase 0.5: Programming Basics",
  "05.Beginner On-Ramp Optional 0/65",
  "Phase 1: Array and String Patterns",
  "06.Arrays and Strings Basics 0/2",
  "Introduction to Arrays",
  "Practice Problems 0/23",
  "Traversal and Counting",
  "Max Consecutive Ones",
  "Length of Last Word",
];

assert.deepEqual(
  JSON.parse(JSON.stringify(parse(phaseOneLines, "Max Consecutive Ones", ["Max Consecutive Ones", "Length of Last Word"]))),
  {
    phase: "Phase 1: Array and String Patterns",
    mainTopic: "Arrays and Strings Basics",
    category: "Traversal and Counting",
    pattern: "Traversal and Counting",
  }
);

assert.deepEqual(
  JSON.parse(JSON.stringify(parse(phaseOneLines, "Length of Last Word", ["Max Consecutive Ones", "Length of Last Word"]))),
  {
    phase: "Phase 1: Array and String Patterns",
    mainTopic: "Arrays and Strings Basics",
    category: "Traversal and Counting",
    pattern: "Traversal and Counting",
  }
);

const beginnerLines = [
  "Phase 0: Start Here",
  "03.Must-Know Topics 0/3",
  "Phase 0.5: Programming Basics",
  "05.Beginner On-Ramp Optional 0/65",
  "Practice Problems 0/65",
  "Variables, I/O and Operators",
  "Swap Two Numbers",
  "Conditionals",
  "Even or Odd",
];

assert.deepEqual(
  JSON.parse(JSON.stringify(parse(beginnerLines, "Swap Two Numbers", ["Swap Two Numbers", "Even or Odd"]))),
  {
    phase: "Phase 0.5: Programming Basics",
    mainTopic: "Beginner On-Ramp",
    category: "Variables, I/O and Operators",
    pattern: "Variables, I/O and Operators",
  }
);

assert.deepEqual(JSON.parse(JSON.stringify(parse(phaseOneLines, "Problem Not In Navigation", ["Max Consecutive Ones", "Length of Last Word"]))), {});
// Reconfirm that a sibling problem title cannot leak into the category field.
const lengthMeta = parse(
  phaseOneLines,
  "Length of Last Word",
  ["Max Consecutive Ones", "Length of Last Word"]
);
assert.equal(lengthMeta.category, "Traversal and Counting");

const verifiedMax = JSON.parse(JSON.stringify(getCurriculumMetadata("dsa-max-consecutive-ones")));
assert.deepEqual(verifiedMax, {
  phase: "Phase 1: Array and String Patterns",
  mainTopic: "Arrays and Strings Basics",
  category: "Traversal and Counting",
  pattern: "Traversal and Counting",
  classificationSource: "verified-problem-map",
});

context.location.pathname = "/learn/dsa/length-of-last-word";
const verifiedLength = JSON.parse(JSON.stringify(getCurriculumMetadata("dsa-length-of-last-word")));
assert.equal(verifiedLength.mainTopic, "Arrays and Strings Basics");
assert.equal(verifiedLength.pattern, "Traversal and Counting");

context.location.pathname = "/learn/dsa/swap-two-numbers";
const verifiedSwap = JSON.parse(JSON.stringify(getCurriculumMetadata("swap-two-numbers")));
assert.equal(verifiedSwap.phase, "Phase 0.5: Programming Basics");
assert.equal(verifiedSwap.mainTopic, "Beginner On-Ramp");
assert.equal(verifiedSwap.category, "Variables, I/O and Operators");

context.location.pathname = "/learn/dsa/new-problem-id";
const unknownMetadata = JSON.parse(JSON.stringify(getCurriculumMetadata("new-problem-id")));
assert.equal(unknownMetadata.mainTopic, "");
assert.equal(unknownMetadata.classificationSource, "unclassified");

context.document.querySelectorAll = () => [
  { textContent: "AlgoMaster DSA" },
  { textContent: "Max Consecutive Ones" },
];
context.location.pathname = "/learn/dsa/max-consecutive-ones";
assert.equal(getProblemTitle(), "Max Consecutive Ones", "problem title may be an H3, not an H1");

console.log("AlgoMaster curriculum parser: 14 checks passed.");
