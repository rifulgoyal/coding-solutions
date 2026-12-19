// ==========================================
// Push-code-Solutions - Background Service Worker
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
      headers: { Authorization: `token ${token}`, "User-Agent": "Push-code-Solutions" }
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
    headers: { Authorization: `token ${token}`, "User-Agent": "Push-code-Solutions" }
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
      { headers: { Authorization: `token ${token}`, "User-Agent": "Push-code-Solutions" } }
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
      "User-Agent": "Push-code-Solutions",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: repoName,
      description: "My AlgoMaster DSA solutions - auto-synced by Push-code-Solutions 🚀",
      private: isPrivate,
      auto_init: true
    })
  });
  const data = await res.json();
  if (data.full_name) return { success: true, repo: data.full_name };
  return { error: data.message || "Failed to create repo" };
}

// ── File Upload to GitHub ───────────────────────────────────────────────────

async function pushToGitHub(submission) {
  const storage = await chrome.storage.local.get(["github_token", "selected_repo"]);
  const { github_token: token, selected_repo: repo } = storage;
  if (!token || !repo) return { error: "Connect GitHub and select your existing coding-solutions repository first." };

  const { folder, problemTitle, classificationWarning } = getProblemFolder(submission);
  const ext = languageExtension(submission.language);
  const solutionPath = `${folder}/solution.${ext}`;
  const readmePath = `${folder}/README.md`;

  try {
    // Writes are sequential within one submission and queued globally across tabs.
    const solutionResult = await upsertFile(
      token, repo, solutionPath, buildSolutionFile(submission),
      `Update ${problemTitle} (${submission.language || ext})`
    );
    const readme = await buildReadme(submission, token, repo, folder);
    await upsertFile(token, repo, readmePath, readme, `Update ${problemTitle} README`);
    await updateStats(submission);

    // The workflow listens for this final write, after solution.py and README.md.
    let warning = classificationWarning;
    try {
      const trigger = JSON.stringify({ updatedAt: new Date().toISOString() }, null, 2) + "\n";
      await upsertFile(token, repo, ".github/stats-trigger.json", trigger, "Refresh coding statistics");
    } catch (error) {
      warning = [warning, `Statistics refresh will run later: ${error.message}`].filter(Boolean).join(" ");
    }

    return {
      success: true,
      warning,
      url: solutionResult?.content?.html_url || `https://github.com/${repo}/tree/main/${folder}`
    };
  } catch (error) {
    return { error: error.message || "GitHub sync failed." };
  }
}


function getProblemFolder(submission) {
  // The official course chapter is the only topic-level folder. Phase and the
  // narrower curriculum pattern remain metadata in README.md.
  const mainTopic = String(submission.mainTopic || "").trim();
  const topic = toSlug(mainTopic || "Uncategorized");
  const classificationWarning = !mainTopic
    ? "AlgoMaster's course chapter could not be detected. Saved under Uncategorized; check the problem README metadata."
    : "";
  const difficulty = ["Easy", "Medium", "Hard"].includes(submission.difficulty) ? submission.difficulty : "Unknown";
  const problemTitle = String(submission.problemTitle || submission.problemId || "Unknown Problem").trim();
  const problemSlug = toSlug(submission.problemId || "").replace(/^dsa-/, "")
    || toSlug(problemTitle) || "unknown-problem";
  return {
    folder: `AlgoMaster/${topic}/${difficulty}/${problemSlug}`,
    problemTitle,
    classificationWarning
  };
}

async function upsertFile(token, repo, path, content, message) {
  const headers = {
    Authorization: `token ${token}`,
    "User-Agent": "Push-code-Solutions",
    "Content-Type": "application/json"
  };
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const endpoint = `${GITHUB_API}/repos/${repo}/contents/${encodedPath}`;

  // A different GitHub client can still update the branch between our GET and
  // PUT. Re-read the SHA and retry only genuine content/branch conflicts.
  for (let attempt = 0; attempt < 3; attempt++) {
    let sha = null;
    const check = await fetch(endpoint, { headers });
    if (check.ok) {
      const existing = await check.json();
      sha = existing.sha;
      if (!sha) throw new Error(`GitHub did not return a file SHA for ${path}.`);
    } else if (check.status !== 404) {
      const detail = await check.json().catch(() => ({}));
      throw new Error(detail.message || `Could not check ${path} (HTTP ${check.status}).`);
    }

    const body = {
      message,
      content: btoa(unescape(encodeURIComponent(content))),
      ...(sha && { sha })
    };
    const response = await fetch(endpoint, {
      method: "PUT",
      headers,
      body: JSON.stringify(body)
    });
    if (response.ok) return response.json();

    const error = await response.json().catch(() => ({}));
    const conflict = response.status === 409
      || (response.status === 422 && /sha|already exists|does not match/i.test(error.message || ""));
    if (!conflict || attempt === 2) {
      throw new Error(error.message || `Failed to push ${path} (HTTP ${response.status}).`);
    }
  }
  throw new Error(`Could not update ${path} after repeated GitHub conflicts.`);
}

// ── Stats Tracking ──────────────────────────────────────────────────────────

async function updateStats(submission) {
  const stored = await chrome.storage.local.get(["stats", "statsVersion", "syncedProblems"]);
  // Version 2 counts unique AlgoMaster problem IDs, not accepted attempts.
  // Legacy counters were attempt-based and could overcount repeated submissions.
  const problems = stored.statsVersion === 2 ? (stored.syncedProblems || {}) : {};
  const problemId = toSlug(submission.problemId || submission.problemTitle || "unknown").replace(/^dsa-/, "");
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

  await chrome.storage.local.set({ stats, statsVersion: 2, syncedProblems: problems });
}

async function getStats() {
  const stored = await chrome.storage.local.get(["stats", "statsVersion"]);
  return stored.statsVersion === 2 && stored.stats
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

async function buildReadme(sub, token, repo, folder) {
  const date = new Date(sub.timestamp || Date.now()).toISOString().slice(0, 10);
  const solutionFiles = await listSolutionFiles(token, repo, folder);
  const externalLink = sub.externalUrl ? `[Open original problem](${sub.externalUrl})` : "Not available";
  const video = sub.videoAvailable ? "Available on AlgoMaster" : "Not detected";
  const topics = (sub.topics || []).map(markdownCell).join(", ") || "Not provided";
  const companies = (sub.companies || []).map(markdownCell).join(", ") || "Not provided";
  const description = String(sub.description || "Problem statement could not be extracted from the page. See the AlgoMaster link below.").trim();
  const pattern = markdownCell(sub.pattern || sub.category);
  const classification = sub.mainTopic ? "Detected" : "Needs review";
  const title = markdownCell(sub.problemTitle);
  const language = markdownCell(sub.language);
  const problemId = markdownCell(sub.problemId);
  const canonicalId = markdownCell(sub.canonicalProblemId || toSlug(sub.problemTitle));
  const mainTopic = markdownCell(sub.mainTopic);
  const phase = markdownCell(sub.phase);
  const category = markdownCell(sub.category);

  return `<div align="center">\n\n# ${title}\n\n**AlgoMaster · ${markdownCell(sub.difficulty || "Unknown")} · ${language}**\n\n${sub.externalUrl ? `[Original problem](${sub.externalUrl}) · ` : ""}[AlgoMaster page](${sub.url})\n\n</div>\n\n> Automatically synced after an accepted submission.\n\n## 🧭 Curriculum metadata\n\n| Field | Value |\n|---|---|\n| **Platform** | AlgoMaster |\n| **Platform problem ID** | \`${problemId}\` |\n| **Canonical problem ID** | \`${canonicalId}\` |\n| **Difficulty** | ${markdownCell(sub.difficulty || "Unknown")} |\n| **Main topic** | ${mainTopic} |\n| **Phase** | ${phase} |\n| **Category** | ${category} |\n| **Curriculum pattern** | ${pattern} |\n| **Classification status** | ${classification} (${markdownCell(sub.classificationSource || "unknown source")}) |\n| **Topics** | ${topics} |\n| **Company tags** | ${companies} |\n| **Frequency** | ${sub.frequency ?? "Not available"} |\n| **Video explanation** | ${video} |\n| **Original problem** | ${externalLink} |\n| **AlgoMaster page** | [Open problem](${sub.url}) |\n\n## 📝 Problem statement, examples and constraints\n\n${description}\n\n## 💻 Latest accepted submission\n\n| Metric | Value |\n|---|---|\n| **Language** | ${language} |\n| **Verdict** | Accepted |\n| **Tests passed** | ${sub.passedTests ?? "N/A"}/${sub.totalTests ?? "N/A"} |\n| **Failed tests** | ${sub.failedTests ?? "N/A"} |\n| **Runtime** | ${sub.runtime ?? "N/A"} ms |\n| **Memory** | ${sub.memory ?? "N/A"} MB |\n| **Last synced** | ${date} |\n\n## 📂 Solution files\n\n<!-- SOLUTION-FILES:START -->\n${solutionFiles.map(file => `- [\`${file}\`](./${file})`).join("\n") || "- No solution files found."}\n<!-- SOLUTION-FILES:END -->\n\n---\n\n*Synced by Push-code-Solutions.*\n`;
}

async function listSolutionFiles(token, repo, folder) {
  const path = folder.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(`${GITHUB_API}/repos/${repo}/contents/${path}`, {
    headers: { Authorization: `token ${token}`, "User-Agent": "Push-code-Solutions" }
  });
  if (!response.ok) return [];
  const files = await response.json();
  return Array.isArray(files)
    ? files.filter(file => file.type === "file" && /^solution(?:-\d+)?\./i.test(file.name))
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
      case "push_submission":
        sendResponse(await enqueueGitHubPush(message.submission));
        break;
      case "get_stats":
        sendResponse(await getStats());
        break;
      case "get_status": {
        const data = await chrome.storage.local.get([
          "github_token", "github_user", "github_avatar",
          "github_name", "selected_repo", "stats", "statsVersion", "syncedProblems"
        ]);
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
    languageExtension, toSlug, upsertFile, enqueueGitHubPush
  };
}
