// ==========================================
// Code-push - Background Service Worker
// Handles GitHub OAuth & API communication
// ==========================================

const GITHUB_API = "https://api.github.com";

// Serialize pushes across every AlgoMaster tab. A per-tab flag alone cannot
// prevent two tabs from racing GitHub Contents API SHA updates.
let pushQueue = Promise.resolve();

function enqueueGitHubPush(submission) {
  const job = pushQueue.then(() => pushToGitHub(submission), () => pushToGitHub(submission));
  pushQueue = job.then(() => undefined, () => undefined);
  return job;
}

// ── OAuth Flow ──────────────────────────────────────────────────────────────

/**
 * Initiates GitHub OAuth using chrome.identity.launchWebAuthFlow
 * Replace CLIENT_ID with your actual GitHub OAuth App client ID
 */
async function authorizeGitHub() {
  const CLIENT_ID = await getStoredValue("github_client_id");
  if (!CLIENT_ID) {
    return { error: "No client ID configured. Please set your GitHub OAuth App Client ID in settings." };
  }

  const REDIRECT_URI = chrome.identity.getRedirectURL("github");
  const scope = "repo user:email";
  const authURL =
    `https://github.com/login/oauth/authorize` +
    `?client_id=${CLIENT_ID}` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&response_type=token`;

  return new Promise((resolve) => {
    chrome.identity.launchWebAuthFlow(
      { url: authURL, interactive: true },
      async (responseUrl) => {
        if (chrome.runtime.lastError || !responseUrl) {
          resolve({ error: chrome.runtime.lastError?.message || "Auth cancelled" });
          return;
        }

        // GitHub OAuth returns code in URL params for web flow
        const url = new URL(responseUrl);
        const code = url.searchParams.get("code");

        if (!code) {
          // Try to get access_token directly (implicit flow)
          const hashParams = new URLSearchParams(url.hash.replace("#", ""));
          const token = hashParams.get("access_token");
          if (token) {
            await saveToken(token);
            resolve({ success: true, token });
            return;
          }
          resolve({ error: "No authorization code received" });
          return;
        }

        // Exchange code for token via background (requires client secret)
        // For security, client secret should be on YOUR backend server
        // This is a placeholder - see README for server setup
        const CLIENT_SECRET = await getStoredValue("github_client_secret");
        if (!CLIENT_SECRET) {
          resolve({ 
            error: "Client secret required. Add it in extension settings or set up a token exchange server.",
            code: code 
          });
          return;
        }

        try {
          const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
            method: "POST",
            headers: {
              "Accept": "application/json",
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              client_id: CLIENT_ID,
              client_secret: CLIENT_SECRET,
              code: code
            })
          });
          const tokenData = await tokenRes.json();
          if (tokenData.access_token) {
            await saveToken(tokenData.access_token);
            resolve({ success: true, token: tokenData.access_token });
          } else {
            resolve({ error: tokenData.error_description || "Token exchange failed" });
          }
        } catch (e) {
          resolve({ error: e.message });
        }
      }
    );
  });
}

// Alternative: Use a Personal Access Token directly
async function savePersonalAccessToken(token) {
  try {
    const userRes = await fetch(`${GITHUB_API}/user`, {
      headers: { Authorization: `token ${token}`, "User-Agent": "Code-push" }
    });
    if (!userRes.ok) throw new Error("Invalid token");
    const user = await userRes.json();
    await chrome.storage.local.set({
      github_token: token,
      github_user: user.login,
      github_avatar: user.avatar_url,
      github_name: user.name || user.login
    });
    return { success: true, user: user.login };
  } catch (e) {
    return { error: e.message };
  }
}

async function saveToken(token) {
  const userRes = await fetch(`${GITHUB_API}/user`, {
    headers: { Authorization: `token ${token}`, "User-Agent": "Code-push" }
  });
  const user = await userRes.json();
  await chrome.storage.local.set({
    github_token: token,
    github_user: user.login,
    github_avatar: user.avatar_url,
    github_name: user.name || user.login
  });
}

async function logout() {
  await chrome.storage.local.remove([
    "github_token", "github_user", "github_avatar",
    "github_name", "selected_repo", "stats", "statsVersion", "syncedProblems"
  ]);
  return { success: true };
}

// ── GitHub Repo Operations ──────────────────────────────────────────────────

async function listRepos(token) {
  const repos = [];
  let page = 1;
  while (true) {
    const res = await fetch(
      `${GITHUB_API}/user/repos?per_page=100&page=${page}&sort=updated&type=all`,
      { headers: { Authorization: `token ${token}`, "User-Agent": "Code-push" } }
    );
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) break;
    repos.push(...data.map(r => ({ name: r.full_name, private: r.private, url: r.html_url })));
    if (data.length < 100) break;
    page++;
  }
  return repos;
}

async function createRepo(token, repoName, isPrivate = true) {
  const res = await fetch(`${GITHUB_API}/user/repos`, {
    method: "POST",
    headers: {
      Authorization: `token ${token}`,
      "User-Agent": "Code-push",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: repoName,
      description: "My AlgoMaster DSA solutions - auto-synced by Code-push 🚀",
      private: isPrivate,
      auto_init: true
    })
  });
  const data = await res.json();
  if (data.full_name) return { success: true, repo: data.full_name };
  return { error: data.message || "Failed to create repo" };
}

// ── File Upload to GitHub ───────────────────────────────────────────────────

async function getSubmissionFingerprints(code, language) {
  if (!globalThis.CodePushFingerprints || typeof globalThis.parsePython !== "function") {
    await import("../analysis/fingerprints.js");
    const parser = await import("../vendor/python-ast.mjs");
    globalThis.parsePython = parser.parse;
  }
  return globalThis.CodePushFingerprints.compute(code, language, globalThis.parsePython);
}

async function readRepositoryTextFile(token, repo, path) {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(GITHUB_API + "/repos/" + repo + "/contents/" + encodedPath, {
    headers: { Authorization: "token " + token, "User-Agent": "Code-push" }
  });
  if (response.status === 404) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Could not read " + path + " (HTTP " + response.status + ").");
  if (typeof data.content !== "string" || data.encoding !== "base64") {
    throw new Error("GitHub did not return base64 content for " + path + ".");
  }
  const binary = atob(data.content.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function findDuplicateSolution(candidate, records, language) {
  const sameLanguage = records.filter(record =>
    String(record.language || "").toLowerCase() === String(language || "").toLowerCase()
  );
  const exact = sameLanguage.find(record => candidate.exactFingerprint &&
    record.exactFingerprint === candidate.exactFingerprint);
  if (exact) return { type: "exact", filename: exact.filename, approachName: exact.approachName || "" };
  const structural = sameLanguage.find(record => candidate.astFingerprint &&
    record.astFingerprint === candidate.astFingerprint);
  if (structural) return { type: "ast", filename: structural.filename, approachName: structural.approachName || "" };
  return null;
}

function getNextSolutionFileName(extension, existingFiles = []) {
  const names = new Set(existingFiles.map(name => String(name).toLowerCase()));
  const primary = "solution." + extension;
  if (!names.has(primary.toLowerCase())) return primary;
  let number = 1;
  while (names.has("solution_" + number + "." + extension) || names.has("solution-" + number + "." + extension)) number++;
  return "solution_" + number + "." + extension;
}

function validateSolutionFileName(filename, extension) {
  const value = String(filename || "").trim();
  if (!/^solution(?:[_-][a-z0-9_-]+)?\.[a-z0-9]+$/i.test(value)) {
    throw new Error("Filename must start with solution and contain only letters, numbers, underscores or hyphens.");
  }
  if (!value.toLowerCase().endsWith("." + extension.toLowerCase())) {
    throw new Error("Filename must use the ." + extension + " extension for this language.");
  }
  return value;
}

async function loadExistingSolutionState(token, repo, folder, language) {
  const extension = languageExtension(language);
  const indexText = await readRepositoryTextFile(token, repo, folder + "/approaches.json");
  let index = { version: 1, platform: "AlgoMaster", problemId: folder.split("/").pop(), solutions: [] };
  if (indexText !== null) {
    try {
      const parsed = JSON.parse(indexText);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.solutions)) throw new Error("approaches.json has an unsupported structure.");
      index = parsed;
    } catch (error) {
      throw new Error("Could not read approach metadata safely: " + error.message);
    }
  }
  const solutionFiles = await listSolutionFiles(token, repo, folder);
  const records = [...index.solutions];
  for (const filename of solutionFiles) {
    if (!filename.toLowerCase().endsWith("." + extension.toLowerCase())) continue;
    if (records.some(record => record.filename === filename &&
      String(record.language || "").toLowerCase() === String(language || "").toLowerCase())) continue;
    const existingSource = await readRepositoryTextFile(token, repo, folder + "/" + filename);
    if (existingSource === null) continue;
    const fingerprints = await getSubmissionFingerprints(existingSource, language);
    records.push({
      language: String(language || "").toLowerCase(), filename, approachName: "Existing solution",
      exactFingerprint: fingerprints.exactFingerprint, astFingerprint: fingerprints.astFingerprint,
      astStatus: fingerprints.astStatus, legacy: true
    });
  }
  index.solutions = records;
  return { index, solutionFiles };
}

async function detectSubmissionApproach(submission) {
  const language = String(submission.language || "").toLowerCase();
  if (language !== "python" && language !== "python3") {
    return { name: "Approach 1", catalogueLabel: null, confidence: "low", evidence: [], reason: "unsupported-language" };
  }
  if (!globalThis.CodePushApproachDetector) await import("../analysis/approach-detector.js");
  return globalThis.CodePushApproachDetector.detect(submission.code, submission.approachCatalogue || [], globalThis.parsePython);
}
async function analyzeSubmission(submission) {
  const storage = await chrome.storage.local.get(["github_token", "selected_repo"]);
  const token = storage.github_token;
  const repo = storage.selected_repo;
  if (!token || !repo) return { error: "Connect GitHub and select a repository first." };
  try {
    const folder = getProblemFolder(submission).folder;
    const language = String(submission.language || "").toLowerCase();
    const extension = languageExtension(language);
    const fingerprints = await getSubmissionFingerprints(submission.code, language);
    const state = await loadExistingSolutionState(token, repo, folder, language);
    const duplicate = findDuplicateSolution(fingerprints, state.index.solutions, language);
    const approachSuggestion = await detectSubmissionApproach(submission);
    const names = state.solutionFiles.concat(state.index.solutions.map(solution => solution.filename).filter(Boolean));
    return { success: true, duplicate, fingerprints, suggestedFileName: getNextSolutionFileName(extension, names) };
  } catch (error) {
    return { error: error.message || "Could not compare the submitted solution." };
  }
}

async function pushToGitHub(submission) {
  const storage = await chrome.storage.local.get(["github_token", "selected_repo"]);
  const token = storage.github_token;
  const repo = storage.selected_repo;
  if (!token || !repo) return { error: "Connect GitHub and select your existing coding-solutions repository first." };
  const folderInfo = getProblemFolder(submission);
  const folder = folderInfo.folder;
  const problemTitle = folderInfo.problemTitle;
  const language = String(submission.language || "").toLowerCase();
  const extension = languageExtension(language);
  try {
    const fingerprints = await getSubmissionFingerprints(submission.code, language);
    const state = await loadExistingSolutionState(token, repo, folder, language);
    const duplicate = findDuplicateSolution(fingerprints, state.index.solutions, language);
    if (duplicate) return { success: true, duplicate: true, duplicateType: duplicate.type, existingFile: duplicate.filename };
    const knownFiles = state.solutionFiles.concat(state.index.solutions.map(solution => solution.filename).filter(Boolean));
    const solutionFileName = validateSolutionFileName(submission.solutionFileName || getNextSolutionFileName(extension, knownFiles), extension);
    if (knownFiles.some(filename => String(filename).toLowerCase() === solutionFileName.toLowerCase())) {
      return { error: "The filename " + solutionFileName + " already exists. Choose another filename." };
    }
    const savedForLanguage = state.index.solutions.filter(solution => String(solution.language || "").toLowerCase() === language);
    const suggestedApproach = submission.approachSuggestion || await detectSubmissionApproach(submission);
    const approachName = String(submission.approachName || suggestedApproach.name || "").trim() || "Approach " + (savedForLanguage.length + 1);
    state.index.version = 1;
    state.index.platform = "AlgoMaster";
    state.index.problemId = submission.problemSlug || submission.problemId;
    state.index.solutions.push({
      language, filename: solutionFileName, approachName,
      exactFingerprint: fingerprints.exactFingerprint, astFingerprint: fingerprints.astFingerprint,
      astStatus: fingerprints.astStatus, createdAt: new Date(submission.timestamp || Date.now()).toISOString()
    });
    const solutionPath = folder + "/" + solutionFileName;
    const readmePath = folder + "/README.md";
    const metadataPath = folder + "/approaches.json";
    const solution = buildSolutionFile(submission);
    const readme = await buildReadme(Object.assign({}, submission, { approachName }), token, repo, folder, solutionFileName);
    const metadata = JSON.stringify(state.index, null, 2) + "\n";
    const commit = await createSubmissionCommit(token, repo, [
      { path: solutionPath, content: solution },
      { path: readmePath, content: readme },
      { path: metadataPath, content: metadata }
    ], "Save " + approachName + " for " + problemTitle + " (" + language + ")");
    await updateStats(submission);
    return {
      success: true, warning: folderInfo.classificationWarning, approachName, solutionFileName,
      url: "https://github.com/" + repo + "/blob/" + commit.branch + "/" + solutionPath
    };
  } catch (error) {
    return { error: error.message || "GitHub sync failed." };
  }
}

function getProblemFolder(submission) {
  const mainTopic = String(submission.mainTopic || "").trim();
  const subtopic = String(submission.subtopic || "").trim();
  const topicFolder = toSlug(mainTopic || "Uncategorized");
  const subtopicFolder = toSlug(subtopic || "General");
  const isMapped = submission.classificationStatus === "mapped" && Boolean(mainTopic);
  const classificationWarning = isMapped
    ? ""
    : "No static AlgoMaster curriculum mapping was found. Saved under Uncategorized/General; review the problem README metadata.";
  const problemTitle = String(submission.problemTitle || submission.problemId || "Unknown Problem").trim();
  const problemSlug = toSlug(submission.problemSlug || submission.problemId || "")
    .replace(/^dsa-/, "") || toSlug(problemTitle) || "unknown-problem";

  return {
    folder: `AlgoMaster/${topicFolder}/${subtopicFolder}/${problemSlug}`,
    problemTitle,
    classificationWarning
  };
}

async function createSubmissionCommit(token, repo, files, message) {
  const headers = {
    Authorization: `token ${token}`,
    "User-Agent": "Code-push",
    "Content-Type": "application/json"
  };

  async function request(path, options = {}) {
    const response = await fetch(`${GITHUB_API}/repos/${repo}${path}`, {
      ...options,
      headers
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || `GitHub API request failed (HTTP ${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return data;
  }

  const repository = await request("");
  const branch = repository.default_branch || "main";

  // Build from the latest branch head. If another client pushes before the
  // ref update, retry against that newer head instead of overwriting it.
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await request(`/git/ref/heads/${branch}`);
    const parentSha = ref.object?.sha;
    if (!parentSha) throw new Error("GitHub did not return the selected branch head.");

    const parent = await request(`/git/commits/${parentSha}`);
    const blobs = [];
    for (const file of files) {
      const blob = await request("/git/blobs", {
        method: "POST",
        body: JSON.stringify({ content: file.content, encoding: "utf-8" })
      });
      blobs.push({
        path: file.path,
        mode: "100644",
        type: "blob",
        sha: blob.sha
      });
    }

    const tree = await request("/git/trees", {
      method: "POST",
      body: JSON.stringify({ base_tree: parent.tree.sha, tree: blobs })
    });
    const commit = await request("/git/commits", {
      method: "POST",
      body: JSON.stringify({ message, tree: tree.sha, parents: [parentSha] })
    });

    const response = await fetch(`${GITHUB_API}/repos/${repo}/git/refs/heads/${branch}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ sha: commit.sha, force: false })
    });
    const result = await response.json().catch(() => ({}));
    if (response.ok) return { sha: commit.sha, branch };

    const conflict = response.status === 409
      || (response.status === 422 && /not a fast.forward|reference update failed|out of date/i.test(result.message || ""));
    if (!conflict || attempt === 2) {
      throw new Error(result.message || `Could not update the ${branch} branch (HTTP ${response.status}).`);
    }
  }

  throw new Error("Could not publish the submission after repeated branch updates.");
}


// ── Stats Tracking ──────────────────────────────────────────────────────────

async function updateStats(submission) {
  const stored = await chrome.storage.local.get(["stats", "statsVersion", "syncedProblems"]);
  // Version 3 counts unique AlgoMaster problem URL slugs, not accepted attempts.
  // Legacy counters were attempt-based and could overcount repeated submissions.
  const problems = stored.statsVersion === 3 ? (stored.syncedProblems || {}) : {};
  const problemId = toSlug(submission.problemSlug || submission.problemId || submission.problemTitle || "unknown").replace(/^dsa-/, "");
  const difficulty = ["Easy", "Medium", "Hard"].includes(submission.difficulty)
    ? submission.difficulty.toLowerCase()
    : "unknown";
  const language = String(submission.language || "unknown").toLowerCase();
  const existing = problems[problemId] || { difficulty: "unknown", languages: [] };
  existing.difficulty = difficulty;
  existing.languages = [...new Set([...(existing.languages || []), language])];
  problems[problemId] = existing;

  const stats = { easy: 0, medium: 0, hard: 0, total: 0, languages: {}, lastSolvedAt: new Date().toISOString() };
  for (const problem of Object.values(problems)) {
    stats.total++;
    if (["easy", "medium", "hard"].includes(problem.difficulty)) stats[problem.difficulty]++;
    for (const item of problem.languages || []) {
      stats.languages[item] = (stats.languages[item] || 0) + 1;
    }
  }

  await chrome.storage.local.set({ stats, statsVersion: 3, syncedProblems: problems });
}

async function getStats() {
  const stored = await chrome.storage.local.get(["stats", "statsVersion"]);
  return stored.statsVersion === 3 && stored.stats
    ? stored.stats
    : { easy: 0, medium: 0, hard: 0, total: 0, languages: {}, lastSolvedAt: null };
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function toSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function languageExtension(lang) {
  const map = {
    python: "py", python3: "py", javascript: "js", typescript: "ts",
    java: "java", cpp: "cpp", "c++": "cpp", c: "c", cs: "cs", "c#": "cs",
    ruby: "rb", swift: "swift", kotlin: "kt", go: "go", rust: "rs",
    scala: "scala", php: "php", dart: "dart", r: "r"
  };
  return map[(lang || "").toLowerCase()] || "txt";
}

function buildSolutionFile(sub) {
  // Keep solution files byte-for-byte focused on the submitted source code.
  return (sub.code || "").replace(/^\uFEFF/, "").trimEnd() + "\n";
}

function markdownCell(value) {
  return String(value ?? "Not available").replace(/\|/g, "\\|").replace(/[\r\n]+/g, " ").trim() || "Not available";
}

async function buildReadme(sub, token, repo, folder, submittedSolutionFile) {
  const date = new Date(sub.timestamp || Date.now()).toISOString().slice(0, 10);
  const solutionFiles = await listSolutionFiles(token, repo, folder);
  if (submittedSolutionFile && !solutionFiles.includes(submittedSolutionFile)) {
    solutionFiles.push(submittedSolutionFile);
    solutionFiles.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }
  const description = String(sub.description || "").trim()
    || "The problem statement could not be extracted. Use the AlgoMaster page for the full statement.";
  const title = markdownCell(sub.problemTitle || "Untitled problem");
  const language = String(sub.language || "text").toLowerCase();
  const code = String(sub.code || "").replace(/^\uFEFF/, "").trimEnd();
  const fenceLength = Math.max(3, ...((code.match(/`+/g) || []).map(value => value.length + 1)));
  const fence = "`".repeat(fenceLength);
  const difficulty = markdownCell(sub.difficulty || "Unknown");
  const difficultyColor = ({ Easy: "2ea44f", Medium: "d29922", Hard: "d73a49" })[difficulty] || "6e7781";
  const algoMasterBadge = `[![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](${sub.url})`;
  let originalBadge = "";
  if (sub.externalUrl) {
    let host = "Original problem";
    let logo = "";
    try {
      const url = new URL(sub.externalUrl);
      if (/leetcode\.com$/i.test(url.hostname)) { host = "LeetCode"; logo = "&logo=leetcode&logoColor=white"; }
      else if (/geeksforgeeks\.org$/i.test(url.hostname)) { host = "GeeksforGeeks"; logo = "&logo=geeksforgeeks&logoColor=white"; }
      else if (/codechef\.com$/i.test(url.hostname)) { host = "CodeChef"; logo = "&logo=codechef&logoColor=white"; }
      else host = url.hostname.replace(/^www\./, "");
    } catch (_) {}
    const label = encodeURIComponent(host);
    originalBadge = `[![${host}](https://img.shields.io/badge/${label}-Original%20problem-111827?style=for-the-badge${logo})](${sub.externalUrl})`;
  }

  const statement = description
    .replace(/^Example\s+(\d+)\s*:/gim, "### Example $1")
    .replace(/^Constraints\s*:/gim, "## Constraints");
  const metadata = [
    ["Platform", "AlgoMaster"],
    ["Platform problem ID", sub.platformProblemId || sub.problemId],
    ["Canonical problem ID", sub.problemSlug || sub.problemId || toSlug(sub.problemTitle)],
    ["Difficulty", sub.difficulty || "Unknown"],
    ["Main topic", sub.mainTopic],
    ["Subtopic", sub.subtopic || "General (no named subtopic)"],
    ["Phase", sub.phase],
    ["Classification status", sub.classificationStatus === "mapped" ? "Mapped" : "Needs review"],
    ["Classification source", sub.classificationSource],
    ["Topics", (sub.topics || []).join(", ")],
    ["Company tags", (sub.companies || []).join(", ")],
    ["Frequency", sub.frequency],
    ["AlgoMaster page", sub.url],
    ["Original problem", sub.externalUrl],
    ["Language", sub.language],
    ["Approach", sub.approachName],
    ["Verdict", "Accepted"],
    ["Tests passed", sub.passedTests == null ? null : `${sub.passedTests}/${sub.totalTests ?? "N/A"}`],
    ["Failed tests", sub.failedTests],
    ["Runtime", sub.runtime == null ? null : `${sub.runtime} ms`],
    ["Memory", sub.memory == null ? null : `${sub.memory} MB`],
    ["Last synced", date]
  ].filter(([, value]) => value != null && String(value).trim() !== "")
    .map(([key, value]) => `| **${key}** | ${markdownCell(value)} |`).join("\n");

  return `<div align="center">

# ${title}

![Difficulty](https://img.shields.io/badge/Difficulty-${encodeURIComponent(difficulty)}-${difficultyColor}?style=flat-square) ${algoMasterBadge} ${originalBadge}

</div>

## 📝 Problem statement

${statement}

## 💻 Accepted solution

**${markdownCell(sub.language || "Source")}**

${fence}${language}
${code || "No source code was included in this submission."}
${fence}

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
${solutionFiles.map(file => `- [\`${file}\`](./${file})`).join("\n") || "- No solution files found."}
<!-- SOLUTION-FILES:END -->

<details>
<summary>📋 Problem and submission metadata</summary>

| Field | Value |
|---|---|
${metadata}

</details>

---
*Automatically synced by Code-push.*
`;
}

async function listSolutionFiles(token, repo, folder) {
  const path = folder.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(`${GITHUB_API}/repos/${repo}/contents/${path}`, {
    headers: { Authorization: `token ${token}`, "User-Agent": "Code-push" }
  });
  if (!response.ok) {
    if (response.status === 404) return [];
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.message || `Could not list existing solution files (HTTP ${response.status}).`);
  }
  const files = await response.json();
  return Array.isArray(files)
    ? files.filter(file => file.type === "file" && /^solution(?:[_-][a-z0-9_-]+)?\./i.test(file.name))
      .map(file => file.name).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    : [];
}


function getStoredValue(key) {
  return chrome.storage.local.get(key).then(r => r[key] || null);
}

// ── Message Router ──────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    switch (message.action) {
      case "authorize_github":
        sendResponse(await authorizeGitHub());
        break;
      case "save_pat":
        sendResponse(await savePersonalAccessToken(message.token));
        break;
      case "logout":
        sendResponse(await logout());
        break;
      case "list_repos": {
        const { github_token } = await chrome.storage.local.get("github_token");
        if (!github_token) { sendResponse({ error: "Not authenticated" }); break; }
        sendResponse({ repos: await listRepos(github_token) });
        break;
      }
      case "create_repo": {
        const { github_token } = await chrome.storage.local.get("github_token");
        if (!github_token) { sendResponse({ error: "Not authenticated" }); break; }
        sendResponse(await createRepo(github_token, message.repoName, message.isPrivate));
        break;
      }
      case "set_repo":
        await chrome.storage.local.set({ selected_repo: message.repo });
        sendResponse({ success: true });
        break;
      case "set_auto_push": {
        const enabled = message.enabled === true;
        await chrome.storage.local.set({ auto_push: enabled });
        sendResponse({ success: true, auto_push: enabled });
        break;
      }
      case "analyze_submission":
        sendResponse(await analyzeSubmission(message.submission));
        break;
      case "push_submission":
        sendResponse(await enqueueGitHubPush(message.submission));
        break;
      case "get_stats":
        sendResponse(await getStats());
        break;
      case "get_status": {
        const data = await chrome.storage.local.get([
          "github_token", "github_user", "github_avatar",
          "github_name", "selected_repo", "statsVersion", "syncedProblems", "auto_push"
        ]);
        data.auto_push = data.auto_push === true;
        data.stats = await getStats();
        sendResponse(data);
        break;
      }
      case "save_settings": {
        await chrome.storage.local.set({
          github_client_id: message.clientId,
          github_client_secret: message.clientSecret
        });
        sendResponse({ success: true });
        break;
      }
      default:
        sendResponse({ error: "Unknown action" });
    }
  })();
  return true; // keep message channel open for async
});

if (globalThis.__PCS_TEST_MODE__) {
  globalThis.__PCS_TEST_HOOKS__ = {
    updateStats, getStats, buildSolutionFile, getProblemFolder,
    languageExtension, toSlug, createSubmissionCommit, buildReadme, listSolutionFiles, enqueueGitHubPush,
    getSubmissionFingerprints, detectSubmissionApproach, findDuplicateSolution, getNextSolutionFileName,
    validateSolutionFileName, loadExistingSolutionState, analyzeSubmission, pushToGitHub
  };
}
