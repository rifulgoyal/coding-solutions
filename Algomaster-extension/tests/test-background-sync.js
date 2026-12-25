const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../background/background.js"), "utf8");
const CodePushFingerprints = require("../analysis/fingerprints.js");
const CodePushApproachDetector = require("../analysis/approach-detector.js");
const CodePushApproachDetector = require("../analysis/approach-detector.js");
const { webcrypto } = require("node:crypto");
const { TextDecoder, TextEncoder } = require("node:util");
let parsePython;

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
    chrome, console, fetch: fetchImpl, URL, Promise, Date, Set, setTimeout,
    btoa, atob, TextDecoder, TextEncoder, crypto: webcrypto, CodePushFingerprints, CodePushApproachDetector, parsePython,
    CodePushApproachDetector,
    unescape, encodeURIComponent, globalThis: null, __PCS_TEST_MODE__: true,
  };
  context.globalThis = context;
  vm.runInNewContext(source, context);
  return { hooks: context.__PCS_TEST_HOOKS__, storage };
}

function response(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() { return data; },
  };
}

(async () => {
  ({ parse: parsePython } = await import("../vendor/python-ast.mjs"));
  assert.equal(source.includes("stats-trigger.json"), false, "the obsolete stats trigger must be removed");

  const calls = [];
  const trees = [];
  const blobs = [];
  const commits = [];
  let currentHead = "head-0";
  let branchUpdates = 0;
  let blobNumber = 0;
  let treeNumber = 0;
  let commitNumber = 0;
  let activeFetches = 0;
  let maxActiveFetches = 0;

  const unavailableContext = makeContext(async () => response(403, { message: "API rate limit exceeded" }));
  await assert.rejects(
    () => unavailableContext.hooks.listSolutionFiles("token", "owner/repo", "problem"),
    /API rate limit exceeded/,
    "README generation must not silently drop existing language links when GitHub is unavailable"
  );

  const context = makeContext(async (url, options = {}) => {
    activeFetches++;
    maxActiveFetches = Math.max(maxActiveFetches, activeFetches);
    await new Promise(resolve => setTimeout(resolve, 2));
    const method = options.method || "GET";
    const parsed = new URL(url);
    const pathname = decodeURIComponent(parsed.pathname);
    calls.push({ method, pathname, body: options.body ? JSON.parse(options.body) : null });
    activeFetches--;

    if (pathname === "/repos/owner/repo" && method === "GET") {
      return response(200, { default_branch: "main" });
    }
    if (pathname.endsWith("/contents/AlgoMaster/arrays-and-strings-basics/traversal-and-counting/problem-a/approaches.json")
      || pathname.endsWith("/contents/AlgoMaster/arrays-and-strings-basics/traversal-and-counting/problem-b/approaches.json")) {
      return response(404, { message: "Not Found" });
    }
    if (pathname === "/repos/owner/repo/contents/AlgoMaster/arrays-and-strings-basics/traversal-and-counting/problem-a"
      && method === "GET") {
      return response(200, [
        { type: "file", name: "solution.java" },
        { type: "file", name: "README.md" },
      ]);
    }
    if (pathname.endsWith("/contents/AlgoMaster/arrays-and-strings-basics/traversal-and-counting/problem-b")
      && method === "GET") {
      return response(404, { message: "Not Found" });
    }
    if (pathname === "/repos/owner/repo/git/ref/heads/main" && method === "GET") {
      return response(200, { object: { sha: currentHead } });
    }
    if (pathname.startsWith("/repos/owner/repo/git/commits/") && method === "GET") {
      return response(200, { tree: { sha: `tree-for-${currentHead}` } });
    }
    if (pathname === "/repos/owner/repo/git/blobs" && method === "POST") {
      blobs.push(options.body && JSON.parse(options.body));
      blobNumber++;
      return response(201, { sha: `blob-${blobNumber}` });
    }
    if (pathname === "/repos/owner/repo/git/trees" && method === "POST") {
      const body = JSON.parse(options.body);
      trees.push(body);
      treeNumber++;
      return response(201, { sha: `tree-${treeNumber}` });
    }
    if (pathname === "/repos/owner/repo/git/commits" && method === "POST") {
      const body = JSON.parse(options.body);
      commits.push(body);
      commitNumber++;
      return response(201, { sha: `commit-${commitNumber}` });
    }
    if (pathname === "/repos/owner/repo/git/refs/heads/main" && method === "PATCH") {
      branchUpdates++;
      if (branchUpdates === 1) {
        currentHead = "external-head";
        return response(422, { message: "Update is not a fast forward" });
      }
      currentHead = JSON.parse(options.body).sha;
      return response(200, { object: { sha: currentHead } });
    }
    throw new Error(`Unexpected request: ${method} ${pathname}`);
  }, { github_token: "token", selected_repo: "owner/repo" });

  const submission = (name, language, code) => ({
    problemId: name,
    problemSlug: name,
    problemTitle: name.replace(/-/g, " ").toUpperCase(),
    mainTopic: "Arrays and Strings Basics",
    subtopic: "Traversal and Counting",
    classificationStatus: "mapped",
    difficulty: "Easy",
    language,
    code,
    description: "Given a value, return it.",
    url: `https://algomaster.io/learn/dsa/${name}`,
    timestamp: Date.now(),
  });

  const results = await Promise.all([
    context.hooks.enqueueGitHubPush(submission("problem-a", "python", "print('a')")),
    context.hooks.enqueueGitHubPush(submission("problem-b", "python", "print('b')")),
  ]);

  assert.equal(results.every(result => result.success), true);
  assert.equal(maxActiveFetches, 1, "queued submissions must not overlap GitHub requests");
  assert.equal(branchUpdates, 3, "a non-fast-forward update is retried against the latest branch head");
  assert.equal(commits.length, 3, "the failed ref update is retried with a fresh commit");
  assert.equal(trees.length, 3);

  const problemAReadme = blobs.find(blob => blob.content.includes("# PROBLEM A"));
  assert.ok(problemAReadme);
  assert.ok(problemAReadme.content.includes("solution.java"));
  assert.ok(problemAReadme.content.includes("solution.py"),
    "the question README must include the new language file before the atomic commit");
  const problemBReadme = blobs.find(blob => blob.content.includes("# PROBLEM B"));
  assert.ok(problemBReadme);
  assert.ok(problemBReadme.content.includes("solution.py"));

  for (const tree of trees) {
    assert.equal(tree.tree.length, 3, "solution, README and approach metadata must share one tree");
    assert.deepEqual(
      tree.tree.map(entry => entry.path.split("/").pop()).sort(),
      ["README.md", "approaches.json", "solution.py"]
    );
  }

  const successfulCommits = calls.filter(call =>
    call.method === "PATCH" && call.pathname === "/repos/owner/repo/git/refs/heads/main"
  );
  assert.equal(successfulCommits.length, 3);
  assert.equal(
    calls.some(call => call.pathname.includes("stats-trigger")),
    false,
    "submission sync must not write a stats trigger file"
  );
  assert.equal(context.storage.stats.total, 2, "local popup counters still update after successful sync");
  console.log("Extension GitHub sync: atomic file commits, conflict retry, language list, and queue checks passed.");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
