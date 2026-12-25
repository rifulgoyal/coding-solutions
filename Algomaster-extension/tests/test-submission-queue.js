const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const listeners = {};
const windowStub = {
  __PCS_TEST_MODE__: true,
  addEventListener(type, callback) { listeners[type] = callback; },
};
const heading = { textContent: "Max Consecutive Ones" };
const documentStub = {
  title: "",
  body: { innerText: "Easy", appendChild() {} },
  documentElement: { innerHTML: "" },
  querySelectorAll(selector) {
    if (selector.startsWith("main h1")) return [heading];
    return [];
  },
  querySelector() { return null; },
  getElementById() { return null; },
  createElement() {
    return { style: {}, appendChild() {}, remove() {} };
  },
};

let active = 0;
let maxActive = 0;
const sent = [];
const curriculum = {
  problems: {
    "max-consecutive-ones": {
      phase: "Phase 1: Array and String Patterns",
      mainTopic: "Arrays and Strings Basics",
      subtopic: "Traversal and Counting",
      difficulty: "Easy"
    },
    "length-of-last-word": {
      phase: "Phase 1: Array and String Patterns",
      mainTopic: "Arrays and Strings Basics",
      subtopic: "Traversal and Counting",
      difficulty: "Easy"
    }
  }
};
const chrome = {
  runtime: {
    getURL(path) { return "chrome-extension://test/" + path; },
    async sendMessage(message) {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise(resolve => setTimeout(resolve, 15));
      active--;
      if (message.action === "analyze_submission") {
        return {
          success: true,
          duplicate: null,
          fingerprints: { exactFingerprint: "test", astFingerprint: null },
          approachSuggestion: { name: "Approach 1", confidence: "low", catalogueLabel: null },
          suggestedFileName: "solution.py"
        };
      }
      if (message.action === "get_status") return { auto_push: true };
      if (message.action === "push_submission") {
        sent.push(message.submission.problemId);
        return { success: true, url: "https://github.com/owner/repo", solutionFileName: "solution.py" };
      }
      throw new Error("Unexpected message action: " + message.action);
    },
  },
};
const location = {
  origin: "https://algomaster.io",
  href: "https://algomaster.io/learn/dsa/max-consecutive-ones",
  pathname: "/learn/dsa/max-consecutive-ones",
};
const context = {
  window: windowStub, document: documentStub, location, chrome, console,
  URL, Date, Set, Promise, setTimeout,
  fetch: async () => ({ ok: true, json: async () => curriculum }),
};
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "../content/algomaster.js"), "utf8"),
  context
);

async function submit(problemId, code, requestKind = "submit", response = { status: "accepted", totalTests: 10, passed: 10, failed: 0 }) {
  location.pathname = `/learn/dsa/${problemId}`;
  location.href = `https://algomaster.io/learn/dsa/${problemId}`;
  heading.textContent = problemId.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase());
  await listeners.message({
    source: windowStub,
    origin: location.origin,
    data: {
      source: "push-code-solutions",
      type: "algomaster-submission-result",
      requestKind,
      requestBody: JSON.stringify({ problemId, language: "python", code }),
      response,
    },
  });
}

(async () => {
  await submit("max-consecutive-ones", "print(99)", "run", { status: "accepted", totalTests: 5, passed: 5, failed: 0 });
  await submit("max-consecutive-ones", "print(98)", "submit", { status: "wrong_answer", totalTests: 100, passed: 33, failed: 67 });
  await submit("max-consecutive-ones", "print(1)");
  await submit("max-consecutive-ones", "print(1)"); // Duplicate network event is ignored.
  await submit("length-of-last-word", "print(2)"); // A second real submission is queued, not dropped.
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.deepEqual(sent, ["max-consecutive-ones", "length-of-last-word"]);
  assert.equal(sent.length, 2, "only the explicit push action should upload a submission");
  assert.equal(maxActive, 1, "the content-script queue sends one submission at a time");
  assert.equal(windowStub.__PCS_TEST_HOOKS__.getProblemSlug(), "length-of-last-word");
  console.log("Content submission queue: Run rejection, failed-verdict rejection, dedupe, and serialized sync checks passed.");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
