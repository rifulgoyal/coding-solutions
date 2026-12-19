const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../content/algomaster.js"),
  "utf8"
);

function createElement(tagName, classes = [], text = "", parent = null, href = "") {
  const element = {
    tagName: tagName.toUpperCase(),
    parentElement: parent,
    children: [],
    href,
    text,
    classList: { contains: name => classes.includes(name) },
    querySelector(selector) {
      const [tagName, ...classes] = selector.split(".");
      const matches = node =>
        node.tagName === tagName.toUpperCase() &&
        classes.every(name => node.classList.contains(name));
      const visit = node => {
        for (const child of node.children) {
          if (matches(child)) return child;
          const nested = visit(child);
          if (nested) return nested;
        }
        return null;
      };
      return visit(this);
    },
  };

  Object.defineProperty(element, "textContent", {
    get() {
      return [this.text, ...this.children.map(child => child.textContent)]
        .filter(Boolean).join(" ");
    },
  });

  if (parent) parent.children.push(element);
  return element;
}

let body = createElement("BODY");
const documentStub = {
  get body() { return body; },
  querySelectorAll(selector) {
    if (selector !== "a[href]") return [];
    const links = [];
    const visit = node => {
      for (const child of node.children) {
        if (child.tagName === "A" && child.href) links.push(child);
        visit(child);
      }
    };
    visit(body);
    return links;
  },
  querySelector() { return null; },
};

const windowStub = { __PCS_TEST_MODE__: true, addEventListener() {} };
const context = {
  window: windowStub,
  document: documentStub,
  location: {
    origin: "https://algomaster.io",
    pathname: "/learn/dsa/length-of-last-word",
  },
  console: { info() {}, warn() {}, error: console.error },
  URL,
  setTimeout,
  chrome: {},
};
vm.runInNewContext(source, context);

const {
  getMainTopicFromCourseNavigation,
  getMainTopicFromChapterWrapper,
  getCurriculumMetadata,
} = windowStub.__PCS_TEST_HOOKS__;

function addChapter(title, progress, problems) {
  const chapter = createElement("DIV", ["group", "relative"], "", body);
  const heading = createElement(
    "BUTTON",
    ["flex", "items-center", "text-sm", "font-semibold"],
    "",
    chapter
  );
  const titleContainer = createElement("DIV", ["min-w-0", "flex-1"], "", heading);
  createElement("SPAN", ["min-w-0", "truncate"], title, titleContainer);
  const progressContainer = createElement("DIV", ["flex-shrink-0"], "", heading);
  createElement("SPAN", ["tabular-nums"], progress, progressContainer);

  const contents = createElement("DIV", ["pl-3"], "", chapter);
  for (const [group, items] of problems) {
    const groupContainer = createElement("DIV", [], "", contents);
    if (group) createElement("SPAN", ["font-semibold"], group, groupContainer);
    for (const [slug, label] of items) {
      createElement(
        "A", ["truncate"], label, groupContainer,
        "https://algomaster.io/learn/dsa/" + slug
      );
    }
  }
  return chapter;
}

function setPage(slug) {
  body = createElement("BODY");
  addChapter("Arrays and Strings Basics", "0/2", [
    ["Traversal and Counting", [
      ["max-consecutive-ones", "Max Consecutive Ones"],
      ["length-of-last-word", "Length of Last Word"],
      ["longest-common-prefix", "Longest Common Prefix"],
    ]],
    ["In-place Rearrangement", [["shuffle-the-array", "Shuffle the Array"]]],
  ]);
  addChapter("Hashing and Frequency Counting", "0/3", [
    ["Lookup and Complement", [["two-sum", "Two Sum"]]],
  ]);
  addChapter("Binary Search", "0/3", [
    ["Practice Problems", [["search-in-rotated-array", "Search in Rotated Array"]]],
  ]);
  addChapter("Beginner On-Ramp", "0/65", [
    ["Variables, I/O and Operators", [["swap-two-numbers", "Swap Two Numbers"]]],
  ]);

  const article = createElement("MAIN", [], "", body);
  createElement("DIV", [], "2 MB", article);
  createElement("DIV", [], "00x", article);
  createElement(
    "A", [], "Article anchor", article,
    "https://algomaster.io/learn/dsa/" + slug + "#understanding-the-problem"
  );
  context.location.pathname = "/learn/dsa/" + slug + "/";
}

for (const [slug, expected] of [
  ["length-of-last-word", "Arrays and Strings Basics"],
  ["longest-common-prefix", "Arrays and Strings Basics"],
  ["max-consecutive-ones", "Arrays and Strings Basics"],
  ["two-sum", "Hashing and Frequency Counting"],
  ["search-in-rotated-array", "Binary Search"],
  ["swap-two-numbers", "Beginner On-Ramp"],
]) {
  setPage(slug);
  assert.equal(getMainTopicFromCourseNavigation(), expected, slug);
  assert.equal(
    JSON.parse(JSON.stringify(getCurriculumMetadata())).mainTopic,
    expected
  );
}

// A Practice Problems wrapper does not have the actual chapter heading button.
const fakeGroup = createElement("DIV", ["group", "relative"], "", body);
const practiceButton = createElement("BUTTON", ["font-medium"], "", fakeGroup);
createElement("SPAN", ["tabular-nums"], "3/23", practiceButton);
const fakeProblem = createElement(
  "A", [], "Fake", createElement("DIV", [], "", fakeGroup),
  "https://algomaster.io/learn/dsa/fake"
);
assert.equal(getMainTopicFromChapterWrapper(fakeProblem), "");

// Arbitrary memory/page metadata is not used as a folder topic.
const metadata = createElement("MAIN", [], "", body);
createElement("DIV", [], "2 MB", metadata);
createElement("DIV", [], "00x", metadata);
assert.equal(getMainTopicFromChapterWrapper(fakeProblem), "");

console.log("AlgoMaster chapter-wrapper tests passed.");
