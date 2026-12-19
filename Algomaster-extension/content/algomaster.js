(() => {
  const SOURCE = "push-code-solutions";
  const pendingSubmissionKeys = new Set();
  const completedSubmissionKeys = new Set();
  let submissionQueue = Promise.resolve();

  // Stable fallbacks for the three problems already present in the repository.
  // New problems are classified from the visible course navigation below.
  const KNOWN_CURRICULUM = {
    "max-consecutive-ones": {
      phase: "Phase 1: Array and String Patterns",
      mainTopic: "Arrays and Strings Basics",
      category: "Traversal and Counting",
      pattern: "Traversal and Counting"
    },
    "length-of-last-word": {
      phase: "Phase 1: Array and String Patterns",
      mainTopic: "Arrays and Strings Basics",
      category: "Traversal and Counting",
      pattern: "Traversal and Counting"
    },
    "swap-two-numbers": {
      phase: "Phase 0.5: Programming Basics",
      mainTopic: "Beginner On-Ramp",
      category: "Variables, I/O and Operators",
      pattern: "Variables, I/O and Operators"
    }
  };

  window.addEventListener("message", event => {
    if (event.source !== window || event.origin !== location.origin) return;
    const data = event.data;
    if (data?.source !== SOURCE || data.type !== "algomaster-submission-result") return;

    let request;
    try { request = JSON.parse(data.requestBody || "{}"); } catch (_) { return; }
    const result = data.response || {};

    if (String(result.status || "").toLowerCase() !== "accepted") return;
    if (!request.code || !request.problemId) {
      showToast("Accepted response detected, but code or problem ID was missing.", "warning");
      return;
    }

    const problemSlug = getProblemSlug();
    const key = `${problemSlug || request.problemId}:${request.language}:${request.code}`;
    if (completedSubmissionKeys.has(key) || pendingSubmissionKeys.has(key)) return;

    const curriculum = getCurriculumMetadata(request.problemId);
    const submission = {
      problemId: problemSlug || request.problemId,
      problemSlug,
      platformProblemId: request.problemId,
      problemTitle: getProblemTitle(),
      difficulty: getDifficulty(),
      ...curriculum,
      frequency: getFrequency(),
      description: getProblemDescription(),
      topics: getTopicTags(),
      companies: getCompanyTags(),
      language: request.language,
      code: request.code,
      totalTests: result.totalTests ?? null,
      passedTests: result.passed ?? null,
      failedTests: result.failed ?? null,
      runtime: result.executionTime ?? null,
      memory: result.memoryUsed ?? null,
      url: location.href,
      externalUrl: getExternalProblemUrl(),
      videoAvailable: hasVideo(),
      timestamp: Date.now()
    };

    if (!submission.problemTitle) {
      showToast("Accepted, but the problem title could not be read. Please refresh and try again.", "warning");
      return;
    }

    pendingSubmissionKeys.add(key);
    console.info("[Push-code-Solutions] Submission metadata", {
      problemId: submission.problemId,
      phase: submission.phase,
      mainTopic: submission.mainTopic,
      category: submission.category,
      pattern: submission.pattern,
      classificationSource: submission.classificationSource
    });

    // Do not drop a second accepted submission while the first GitHub upload is running.
    submissionQueue = submissionQueue.then(async () => {
      try {
        showToast("Accepted! Syncing solution to GitHub…", "info");
        const response = await chrome.runtime.sendMessage({ action: "push_submission", submission });
        if (response?.success) {
          completedSubmissionKeys.add(key);
          if (response.warning) showToast(`Solution synced. ${response.warning}`, "warning", response.url);
          else showToast("Solution synced to GitHub!", "success", response.url);
        } else {
          showToast(`GitHub sync failed: ${response?.error || "Unknown error"}`, "error");
        }
      } catch (error) {
        console.error("[Push-code-Solutions]", error);
        showToast(`Sync error: ${error.message}`, "error");
      } finally {
        pendingSubmissionKeys.delete(key);
      }
    });
  });

  function getProblemSlug() {
    return decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || "")
      .toLowerCase().replace(/^dsa-/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function getProblemTitle() {
    const pathSlug = decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || "")
      .toLowerCase().replace(/^dsa-/, "");
    const headings = [...document.querySelectorAll("main h1, main h2, main h3, main h4, h1, h2, h3, h4")];
    const matchedHeading = headings.find(heading => {
      const headingSlug = normalizeCurriculumLine(heading.textContent)
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      return headingSlug === pathSlug || headingSlug.startsWith(`${pathSlug}-`);
    });
    if (matchedHeading?.textContent?.trim()) return matchedHeading.textContent.trim();

    const documentTitle = String(document.title || "").replace(/\s*[|–]\s*AlgoMaster.*$/i, "").trim();
    if (documentTitle) return documentTitle;
    return headings.find(heading => heading.textContent?.trim())?.textContent?.trim() || "";
  }

  function getDifficulty() {
    const header = document.querySelector("main header") || document.querySelector("main");
    const text = header?.innerText || document.body.innerText.slice(0, 1500);
    const match = text.match(/\b(Easy|Medium|Hard)\b/i);
    return match ? match[1][0].toUpperCase() + match[1].slice(1).toLowerCase() : "Unknown";
  }

  function getProblemDescription() {
    const candidates = [...document.querySelectorAll("main .payload-richtext, .payload-richtext")]
      .filter(node => /\bGiven\b/i.test(node.innerText || "") && (node.innerText || "").length < 20000)
      .sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    const source = candidates[0] || document.querySelector("main article");
    if (!source) return "";

    const clone = source.cloneNode(true);
    clone.querySelectorAll([
      "button", "video", "iframe", "canvas", "svg", "style", "script",
      "[role='button']", "[aria-live]", "[class*='visual']", "[class*='animation']",
      "[class*='editor']", "[class*='hint']", "[class*='diagram']"
    ].join(",")).forEach(node => node.remove());

    // Keep the actual statement before the learning article. Use a DOM Range:
    // removing an ancestor of this heading would also remove the statement.
    const learningHeading = [...clone.querySelectorAll("h1, h2, h3, h4, h5, h6")]
      .find(heading => /^understanding the problem$/i.test(heading.textContent.trim()));
    let contentRoot = clone;
    if (learningHeading) {
      const range = document.createRange();
      range.selectNodeContents(clone);
      range.setEndBefore(learningHeading);
      contentRoot = document.createElement("div");
      contentRoot.append(range.cloneContents());
    }

    const lines = (contentRoot.innerText || contentRoot.textContent || "")
      .split("\n")
      .map(line => line.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .filter(line => !/^(loading animation\.\.\.|try it yourself|input visualize|evaluate|run|submit|hints?)$/i.test(line))
      .filter(line => !/^\d+$/.test(line));

    return lines.join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function getTopicTags() {
    const tags = [...document.querySelectorAll('a[href*="/tag/"], [data-topic], [class*="topic-tag"]')]
      .map(el => el.textContent.trim()).filter(Boolean);
    return [...new Set(tags)];
  }

  function getCompanyTags() {
    const labels = [...document.querySelectorAll("a, button, span")]
      .filter(el => /company/i.test(el.getAttribute("aria-label") || ""));
    return [...new Set(labels.map(el => el.textContent.trim()).filter(Boolean))];
  }

  function getExternalProblemUrl() {
    const link = [...document.querySelectorAll('a[href]')]
      .find(el => /leetcode\.com\/problems\//i.test(el.href));
    return link?.href || "";
  }

  function hasVideo() {
    return Boolean(document.querySelector("video, [aria-label*='Video player'], a[href*='/video']"));
  }

  function getCurriculumMetadata(problemId) {
    const knownSlug = location.pathname.split("/").filter(Boolean).pop()?.toLowerCase();
    const problemKey = String(problemId || "").toLowerCase().replace(/^dsa-/, "");
    const fallback = KNOWN_CURRICULUM[knownSlug] || KNOWN_CURRICULUM[problemKey] || null;
    const parsed = parseCurriculumNavigation();

    const parsedConflictsWithFallback = fallback && ["phase", "mainTopic", "category"]
      .some(key => parsed[key] && toCurriculumKey(parsed[key]) !== toCurriculumKey(fallback[key]));
    const useVerifiedFallback = Boolean(parsedConflictsWithFallback);
    const selected = useVerifiedFallback ? fallback : parsed;

    const result = {
      phase: selected.phase || fallback?.phase || "",
      mainTopic: selected.mainTopic || fallback?.mainTopic || "",
      category: selected.category || fallback?.category || "",
      pattern: selected.pattern || fallback?.pattern || "",
      classificationSource: useVerifiedFallback
        ? "verified-problem-map"
        : parsed.mainTopic ? "course-navigation" : (fallback ? "verified-problem-map" : "unclassified")
    };

    if (!result.mainTopic) {
      console.warn("[Push-code-Solutions] Curriculum chapter was not found; problem will be saved under Uncategorized.", {
        title: getProblemTitle(), path: location.pathname
      });
    }
    return result;
  }

  function parseCurriculumNavigation() {
    const currentPath = normalizePath(location.pathname);
    const matchingLinks = [...document.querySelectorAll("a[href]")].filter(link => {
      try { return normalizePath(new URL(link.href, location.origin).pathname) === currentPath; }
      catch (_) { return false; }
    });
    if (!matchingLinks.length) return {};

    const navRoot = chooseCurriculumRoot(matchingLinks);
    const lines = getVisibleTextLines(navRoot);
    const title = normalizeCurriculumLine(matchingLinks[0].textContent) || normalizeCurriculumLine(getProblemTitle());
    const problemTitles = [...navRoot.querySelectorAll("a[href]")]
      .filter(isProblemNavigationLink)
      .map(link => normalizeProblemLabel(link.textContent))
      .filter(Boolean);
    return parseCurriculumLines(lines, title, problemTitles);
  }

  // Kept separate from DOM discovery so the course-outline mapping can be tested
  // against representative sidebar text without needing a live AlgoMaster page.
  function parseCurriculumLines(lines, title, problemTitles = []) {
    const normalizedLines = lines.map(normalizeCurriculumLine).filter(Boolean);
    const knownProblemTitles = new Set(problemTitles.map(value => normalizeProblemLabel(value).toLowerCase()));
    knownProblemTitles.add(normalizeProblemLabel(title).toLowerCase());
    const normalizedTitle = normalizeProblemLabel(title).toLowerCase();
    let titleIndex = -1;
    for (let i = normalizedLines.length - 1; i >= 0; i--) {
      if (normalizeProblemLabel(normalizedLines[i]).toLowerCase() === normalizedTitle) {
        titleIndex = i;
        break;
      }
    }
    if (titleIndex < 0) return {};

    const phaseIndex = lastIndexBefore(normalizedLines, titleIndex, isPhaseLine);
    const chapterIndex = lastIndexBefore(normalizedLines, titleIndex, isChapterLine);
    const phase = phaseIndex >= 0 ? normalizedLines[phaseIndex] : "";
    const mainTopic = chapterIndex >= 0 ? extractChapterTitle(normalizedLines[chapterIndex]) : "";
    const sectionStart = chapterIndex >= 0 ? chapterIndex + 1 : Math.max(0, phaseIndex + 1);
    const sectionLines = normalizedLines.slice(sectionStart, titleIndex);
    // The outline lists multiple problem links underneath one curriculum group.
    // For the second or later problem, the preceding line is another problem
    // title—not the category—so exclude all problem-link labels before choosing.
    const categoryLine = [...sectionLines].reverse().find(line =>
      isCurriculumGroupLine(line) && !knownProblemTitles.has(normalizeProblemLabel(line).toLowerCase())
    ) || "";
    const category = normalizeCurriculumLine(categoryLine);

    return { phase, mainTopic, category, pattern: category };
  }

  function chooseCurriculumRoot(matchingLinks) {
    let best = null;
    let bestScore = -Infinity;

    for (const link of matchingLinks) {
      for (let node = link.parentElement, depth = 0; node && node !== document.body && depth < 12; node = node.parentElement, depth++) {
        const text = node.innerText || "";
        const lines = getVisibleTextLines(node);
        const phaseCount = lines.filter(isPhaseLine).length;
        const chapterCount = lines.filter(isChapterLine).length;
        const problemLinkCount = [...node.querySelectorAll("a[href]")].filter(isProblemNavigationLink).length;
        if (phaseCount === 0 || chapterCount === 0 || problemLinkCount < 4) continue;

        const identity = `${node.tagName} ${node.id || ""} ${typeof node.className === "string" ? node.className : ""}`;
        const semantic = /aside|nav|sidebar|curriculum|course|lesson|chapter/i.test(identity) ? 10000 : 0;
        const courseTitle = /Data Structures and Algorithms/i.test(text) ? 1000 : 0;
        const score = semantic + courseTitle + phaseCount * 500 + chapterCount * 100 + problemLinkCount * 10 - depth;
        if (score > bestScore) {
          best = node;
          bestScore = score;
        }
      }
    }
    return best || matchingLinks[0].closest("aside, nav, [role='navigation']") || document.body;
  }

  function isProblemNavigationLink(link) {
    try {
      const path = normalizePath(new URL(link.href, location.origin).pathname);
      return /^\/learn\/dsa\/[^/]+$/i.test(path);
    } catch (_) {
      return false;
    }
  }

  function getVisibleTextLines(root) {
    return (root?.innerText || "").split("\n")
      .map(normalizeCurriculumLine)
      .filter(Boolean);
  }

  function lastIndexBefore(lines, end, predicate) {
    for (let i = end - 1; i >= 0; i--) if (predicate(lines[i])) return i;
    return -1;
  }

  function isPhaseLine(line) {
    return /^Phase\s+[\d.]+\s*:/i.test(normalizeCurriculumLine(line));
  }

  function isChapterLine(line) {
    return /^\d{1,2}\s*\.\s*\S/.test(normalizeCurriculumLine(line));
  }

  function extractChapterTitle(line) {
    return normalizeCurriculumLine(line)
      .replace(/^\d{1,2}\s*\.\s*/, "")
      .replace(/\s+\d+\s*\/\s*\d+\s*$/, "")
      .replace(/\s+Optional\s*$/i, "")
      .trim();
  }

  function isCurriculumGroupLine(line) {
    const value = normalizeCurriculumLine(line);
    if (!value || isPhaseLine(value) || isChapterLine(value)) return false;
    if (/^Practice Problems(?:\s+\d+\s*\/\s*\d+)?$/i.test(value)) return false;
    if (/^\d+\s*\/\s*\d+$/.test(value)) return false;
    if (/^(Data Structures and Algorithms|Toggle menu|Search chapters\.\.\.)$/i.test(value)) return false;
    if (/^(Introduction to|What is |Join the |Course Introduction|DSA Roadmap)/i.test(value)) return false;
    return value.length <= 80;
  }

  function normalizeCurriculumLine(value) {
    return String(value || "").replace(/[\u00a0\t]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function normalizeProblemLabel(value) {
    return normalizeCurriculumLine(value).replace(/\s+\d+\s*\/\s*\d+\s*$/, "").trim();
  }

  function toCurriculumKey(value) {
    return normalizeCurriculumLine(value).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function normalizePath(path) {
    return path.replace(/\/+$/, "") || "/";
  }

  function getFrequency() {
    const html = document.documentElement.innerHTML;
    const needle = `dsa-${location.pathname.split("/").filter(Boolean).pop()}`;
    let offset = 0;
    while ((offset = html.indexOf(needle, offset)) !== -1) {
      const nearby = html.slice(offset, offset + 500);
      const match = nearby.match(/\\?"frequency\\?"\s*:\s*(\d+)/);
      if (match) return Number(match[1]);
      offset += needle.length;
    }
    const text = (document.querySelector("main header") || document.querySelector("main"))?.innerText || "";
    const match = text.match(/Frequency\s*[:：]?\s*([1-5])/i);
    return match ? Number(match[1]) : null;
  }

  function showToast(message, type = "info", link = "") {
    document.getElementById("push-code-solutions-toast")?.remove();
    const colors = { info: "#2563eb", success: "#16a34a", warning: "#d97706", error: "#dc2626" };
    const toast = document.createElement("div");
    toast.id = "push-code-solutions-toast";
    toast.style.cssText = `position:fixed;right:24px;bottom:24px;z-index:999999;background:#111827;color:#fff;border:1px solid ${colors[type]};padding:12px 16px;border-radius:9px;font:14px sans-serif;box-shadow:0 8px 28px #0005;max-width:380px;`;
    toast.textContent = message + " ";
    if (link) {
      const anchor = document.createElement("a");
      anchor.href = link; anchor.target = "_blank"; anchor.textContent = "Open GitHub";
      anchor.style.cssText = "color:#93c5fd;margin-left:8px";
      toast.appendChild(anchor);
    }
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 7000);
  }

  if (window.__PCS_TEST_MODE__) {
    window.__PCS_TEST_HOOKS__ = { parseCurriculumLines, getCurriculumMetadata, getProblemTitle, getProblemSlug };
  }

  console.info("[Push-code-Solutions] AlgoMaster integration loaded. Waiting for accepted submissions.");
})();
