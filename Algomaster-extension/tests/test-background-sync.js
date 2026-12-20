const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../background/background.js"), "utf8");

function makeContext(fetchImpl, storage = {}) {
  const chrome = {
    runtime: { onMessage: { addListener() {} } },
    storage: {
      local: {
        async get(keys) {
          const names = Array.isArray(keys) ? keys : [keys];
          return Object.fromEntries(names.map(key => [key, storage[key]]));
        },
        async set(values) { Object.assign(storage, values); },
        async remove(keys) { for (const key of keys) delete storage[key]; },
      },
    },
  };
  const context = {
    chrome, console, fetch: fetchImpl, URL, Promise, Date, Set,
    btoa, unescape, encodeURIComponent, globalThis: null, __PCS_TEST_MODE__: true,
  };
  context.globalThis = context;
  vm.runInNewContext(source, context);
  return { hooks: context.__PCS_TEST_HOOKS__, storage };
}

(async () => {
  // A stale SHA is re-read and retried instead of failing the sync.
  const conflictCalls = [];
  let readCount = 0;
  const conflictContext = makeContext(async (_url, options = {}) => {
    conflictCalls.push(options.method || "GET");
    if (!options.method) {
      readCount++;
      return { ok: true, status: 200, json: async () => ({ sha: readCount === 1 ? "old-sha" : "new-sha" }) };
    }
    if (conflictCalls.filter(method => method === "PUT").length === 1) {
      return { ok: false, status: 422, json: async () => ({ message: "sha does not match" }) };
    }
    return { ok: true, status: 200, json: async () => ({ content: { path: "problem/solution.py" } }) };
  });
  await conflictContext.hooks.upsertFile("token", "owner/repo", "problem/solution.py", "print(1)\n", "sync");
  assert.deepEqual(conflictCalls, ["GET", "PUT", "GET", "PUT"]);

  // Concurrent tab submissions are committed as complete, non-interleaved batches.
  const events = [];
  let activeFetches = 0;
  let maxActiveFetches = 0;
  let triggerExists = false;
  const queueContext = makeContext(async (url, options = {}) => {
    activeFetches++;
    maxActiveFetches = Math.max(maxActiveFetches, activeFetches);
    await new Promise(resolve => setTimeout(resolve, 3));
    const pathName = decodeURIComponent(url.split("/contents/")[1] || "");
    if (options.method === "PUT") {
      events.push(pathName);
      if (pathName === ".github/stats-trigger.json") triggerExists = true;
      activeFetches--;
      return { ok: true, status: 201, json: async () => ({ content: { html_url: `https://github.com/owner/repo/blob/main/${pathName}` } }) };
    }
    if (pathName === ".github/stats-trigger.json" && triggerExists) {
      activeFetches--;
      return { ok: true, status: 200, json: async () => ({ sha: "existing-trigger-sha" }) };
    }
    if (/^AlgoMaster\/[^/]+\/[^/]+\/problem-[ab]$/.test(pathName)) {
      activeFetches--;
      return { ok: true, status: 200, json: async () => [{ type: "file", name: "solution.py" }] };
    }
    activeFetches--;
    return { ok: false, status: 404, json: async () => ({ message: "Not Found" }) };
  }, { github_token: "token", selected_repo: "owner/repo" });

  const submission = name => ({
    problemId: name,
    problemTitle: name.replace("-", " ").toUpperCase(),
    mainTopic: "Arrays and Strings Basics",
    subtopic: "Traversal and Counting",
    classificationStatus: "mapped",
    difficulty: "Easy",
    language: "python",
    code: "print('ok')",
    description: "Given a value, return it.",
    url: `https://algomaster.io/learn/dsa/${name}`,
    timestamp: Date.now(),
  });
  const results = await Promise.all([
    queueContext.hooks.enqueueGitHubPush(submission("problem-a")),
    queueContext.hooks.enqueueGitHubPush(submission("problem-b")),
  ]);
  assert.equal(results.every(result => result.success), true);
  assert.equal(maxActiveFetches, 1, "the global background queue must serialize active GitHub requests");
  assert.deepEqual(events.map(pathName => pathName.split("/").slice(-1)[0]), [
    "solution.py", "README.md", "stats-trigger.json",
    "solution.py", "README.md", "stats-trigger.json",
  ]);
  console.log("Extension GitHub sync: 6 checks passed.");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
