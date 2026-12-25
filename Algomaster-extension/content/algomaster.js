(() => {
  const SOURCE = "push-code-solutions";
  const pendingSubmissionKeys = new Set();
  const completedSubmissionKeys = new Set();
  let submissionQueue = Promise.resolve();

  // The live page can expose complexity notes instead of the original prompt.
  // Keep the verified statement for this existing repository problem.
  const KNOWN_PROBLEM_DESCRIPTIONS = {
    "area-and-perimeter-of-shapes": [
      "Write a function areaAndPerimeter(shape, dims) that returns the area and perimeter of a 2D shape as a two-element array [area, perimeter]. Round both values to two decimal places.",
      "",
      "The shape argument names one of four supported shapes, and dims contains the dimensions:",
      "- **Rectangle:** dims = [length, width]. Area is length * width; perimeter is 2 * (length + width).",
      "- **Square:** dims = [side]. Area is side * side; perimeter is 4 * side.",
      "- **Circle:** dims = [radius]. Area is PI * radius * radius; perimeter is 2 * PI * radius. Use PI = 3.14159.",
      "- **Triangle:** dims = [a, b, c]. Perimeter is a + b + c. Calculate area using Heron's formula: let s = (a + b + c) / 2, then area is sqrt(s * (s - a) * (s - b) * (s - c)).",
      "",
      "### Example 1",
      "",
      "**Input:** shape = \"rectangle\", dims = [4, 3]",
      "",
      "**Output:** [12, 14]",
      "",
      "### Example 2",
      "",
      "**Input:** shape = \"triangle\", dims = [3, 4, 5]",
      "",
      "**Output:** [6, 12]",
      "",
      "## Constraints",
      "",
      "- shape is one of rectangle, square, circle, or triangle.",
      "- Every number in dims is positive.",
      "- For a triangle, the three sides form a valid triangle.",
      "- Use PI = 3.14159 and round each returned value to two decimal places."
    ].join("\n")
  };

  function isConfirmedAcceptedSubmission(requestKind, request, result) {
    if (requestKind !== "submit") return false;
    if (!request || typeof request !== "object" || Array.isArray(request)) return false;

    // Independently reject the observed Run markers, even if the bridge label is wrong.
    if (
      Object.prototype.hasOwnProperty.call(request, "type") ||
      Object.prototype.hasOwnProperty.call(request, "testCases")
    ) {
      return false;
    }

    if (
      typeof request.code !== "string" || !request.code.trim() ||
      typeof request.language !== "string" || !request.language.trim() ||
      typeof request.problemId !== "string" || !request.problemId.trim()
    ) {
      return false;
    }

    if (String(result?.status || "").trim().toLowerCase() !== "accepted") return false;

    const countFields = ["totalTests", "passed", "failed"];
    const hasCounts = countFields.some(field => result[field] !== undefined && result[field] !== null);
    if (hasCounts) {
      if (!countFields.every(field => Number.isInteger(result[field]))) return false;
      if (result.totalTests <= 0 || result.failed !== 0 || result.passed !== result.totalTests) return false;
    }

    return true;
  }

  window.addEventListener("message", async event => {
    if (event.source !== window || event.origin !== location.origin) return;
    const data = event.data;
    if (data?.source !== SOURCE || data.type !== "algomaster-submission-result") return;

    let request;
    try { request = JSON.parse(data.requestBody || "{}"); } catch (_) { return; }
    const result = data.response || {};

    if (!isConfirmedAcceptedSubmission(data.requestKind, request, result)) return;
    if (!request.code || !request.problemId) {
      showToast("Accepted response detected, but code or problem ID was missing.", "warning");
      return;
    }

    const problemSlug = getProblemSlug();
    const key = `${problemSlug || request.problemId}:${request.language}:${request.code}`;
    if (completedSubmissionKeys.has(key) || pendingSubmissionKeys.has(key)) return;
    pendingSubmissionKeys.add(key);

    const curriculum = await getCurriculumMetadata(problemSlug);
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
      approachCatalogue: getApproachCatalogue(),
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
      pendingSubmissionKeys.delete(key);
      showToast("Accepted, but the problem title could not be read. Please refresh and try again.", "warning");
      return;
    }
    console.info("[Code-push] Submission metadata", {
      problemId: submission.problemId,
      mainTopic: submission.mainTopic,
      classificationSource: submission.classificationSource
    });

    // Do not drop a second accepted submission while the first GitHub upload is running.
    submissionQueue = submissionQueue.then(async () => {
      try {
        showToast("Accepted! Syncing solution to GitHub…", "info");
        const response = await chrome.runtime.sendMessage({ action: "push_submission", submission });
        if (response?.duplicate) {
          showToast(`Already saved as ${response.existingFile}. No new GitHub commit was created.`, "info");
        } else if (response?.success) {
          completedSubmissionKeys.add(key);
          if (response.warning) showToast(`Solution synced. ${response.warning}`, "warning", response.url);
          else showToast(`Solution saved as ${response.solutionFileName || "solution file"}.`, "success", response.url);
        } else {
          showToast(`GitHub sync failed: ${response?.error || "Unknown error"}`, "error");
        }
      } catch (error) {
        console.error("[Code-push]", error);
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
      const headingSlug = normalizeText(heading.textContent)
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
      .map(node => ({
        node,
        text: String(node.innerText || node.textContent || "").trim()
      }))
      .filter(({ text }) =>
        text.length > 0 &&
        text.length < 20000 &&
        /\b(?:Given|Write|Implement|Return|Find|Calculate|Create|Design|Determine|You are given|Your task|Build|Compute|Check)\b/i.test(text) &&
        !/^(?:Time|Space) Complexity\s*:/i.test(text) &&
        !/^(?:Approach|Complexity Analysis|Solution Explanation)\b/i.test(text)
      )
      .sort((a, b) => a.text.length - b.text.length);

    // Do not fall back to the whole article. Use a verified statement only
    // for a known problem when the live page exposes no usable prompt block.
    const source = candidates[0]?.node;
    if (!source) return KNOWN_PROBLEM_DESCRIPTIONS[getProblemSlug()] || "";

    return formatProblemStatementMarkdown(serializeProblemStatement(source));
  }

  function serializeProblemStatement(root) {
    const ignoredSelector = [
      "button", "video", "iframe", "canvas", "svg", "style", "script",
      "[role='button']", "[aria-live]", "[class*='visual']",
      "[class*='animation']", "[class*='editor']", "[class*='hint']",
      "[class*='diagram']"
    ].join(",");

    let stoppedAtLearningArticle = false;

    function visit(node) {
      if (!node || stoppedAtLearningArticle) return "";
      if (node.nodeType === 3) return String(node.nodeValue || "").replace(/\s+/g, " ");
      if (node.nodeType !== 1) {
        let text = "";
        for (const child of [...(node.childNodes || [])]) {
          text += visit(child);
          if (stoppedAtLearningArticle) break;
        }
        return text;
      }

      if (node.matches?.(ignoredSelector)) return "";

      const tag = String(node.tagName || "").toLowerCase();
      if (/^h[1-6]$/.test(tag) && /^understanding the problem$/i.test(node.textContent.trim())) {
        stoppedAtLearningArticle = true;
        return "";
      }
      if (tag === "br") return "\n";
      if (tag === "pre") {
        const code = String(node.textContent || "").trim();
        const fence = String.fromCharCode(96).repeat(3);
        return code ? "\n" + fence + "\n" + code + "\n" + fence + "\n\n" : "";
      }

      let children = "";
      for (const child of [...(node.childNodes || [])]) {
        children += visit(child);
        if (stoppedAtLearningArticle) break;
      }
      const value = children.trim();
      if (!value) return "";

      if (/^h[1-6]$/.test(tag)) {
        if (/^example\s+\d+/i.test(value)) return "### " + value.replace(/:$/, "") + "\n\n";
        if (/^constraints\b/i.test(value)) return "## Constraints\n\n";
        return "### " + value + "\n\n";
      }
      if (tag === "p") return value + "\n\n";
      if (tag === "li") return "- " + value + "\n";
      if (tag === "ul" || tag === "ol") return children + "\n";
      if (tag === "blockquote") return "> " + value.replace(/\n/g, "\n> ") + "\n\n";
      if (tag === "strong" || tag === "b") return "**" + value + "**";
      if (tag === "em" || tag === "i") return "*" + value + "*";
      if (tag === "code") {
        const tick = String.fromCharCode(96);
        return tick + value + tick;
      }
      if (tag === "div" || tag === "section" || tag === "article") return children + "\n\n";
      return children;
    }

    return visit(root).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function formatProblemStatementMarkdown(value) {
    const lines = String(value || "").replace(/\r/g, "").split("\n");
    const formatted = [];

    for (const sourceLine of lines) {
      const line = sourceLine.trim();
      if (!line) {
        if (formatted.length && formatted[formatted.length - 1] !== "") formatted.push("");
        continue;
      }

      const headingText = line.replace(/^#{1,6}\s*/, "");
      const example = headingText.match(/^Example\s+(\d+)\s*:?\s*(.*)$/i);
      if (example) {
        formatted.push("### Example " + example[1]);
        if (example[2]) formatted.push(example[2]);
        continue;
      }
      if (/^Constraints\s*:?\s*$/i.test(headingText)) {
        formatted.push("## Constraints");
        continue;
      }

      const label = line.match(/^(-\s*)?(Input|Output|Explanation)\s*:\s*(.*)$/i);
      if (label) {
        formatted.push((label[1] || "") + "**" +
          label[2][0].toUpperCase() + label[2].slice(1).toLowerCase() +
          ":** " + label[3]);
        continue;
      }
      formatted.push(line);
    }

    return formatted.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function getApproachCatalogue() {
    const selectors = "h1, h2, h3, h4, h5, h6, a, button, [role=heading], [role=link]";
    const labels = [...document.querySelectorAll(selectors)]
      .map(element => normalizeText(element.textContent))
      .filter(text => /^Approach\s+\d+\s*:/i.test(text));
    return [...new Set(labels)];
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

  const CURRICULUM_FILE = "data/algomaster-curriculum-extraction.json";
  let curriculumDataPromise = null;

  async function loadCurriculumData() {
    if (!curriculumDataPromise) {
      curriculumDataPromise = fetch(chrome.runtime.getURL(CURRICULUM_FILE))
        .then(response => {
          if (!response.ok) throw new Error("Curriculum JSON returned HTTP " + response.status + ".");
          return response.json();
        })
        .then(data => {
          if (!data || !data.problems || typeof data.problems !== "object") {
            throw new Error("Curriculum JSON is missing its problems mapping.");
          }
          return data;
        })
        .catch(error => {
          curriculumDataPromise = null;
          throw error;
        });
    }
    return curriculumDataPromise;
  }

  async function getCurriculumMetadata(problemSlug = getProblemSlug()) {
    try {
      const data = await loadCurriculumData();
      const problem = data.problems[problemSlug];

      if (!problem || !problem.mainTopic) {
        console.warn("[Code-push] Problem slug is not present in the static curriculum map.", {
          problemSlug,
          title: getProblemTitle(),
          path: location.pathname
        });
        return {
          phase: "",
          mainTopic: "",
          subtopic: "",
          difficulty: getDifficulty(),
          classificationStatus: "needs-review",
          classificationSource: "unmapped"
        };
      }

      return {
        phase: String(problem.phase || ""),
        mainTopic: String(problem.mainTopic || ""),
        subtopic: String(problem.subtopic || ""),
        difficulty: ["Easy", "Medium", "Hard"].includes(problem.difficulty)
          ? problem.difficulty
          : getDifficulty(),
        classificationStatus: "mapped",
        classificationSource: "curriculum-json",
        subtopicSource: problem.subtopicSource || "sidebar-heading"
      };
    } catch (error) {
      console.error("[Code-push] Could not load static curriculum data.", error);
      return {
        phase: "",
        mainTopic: "",
        subtopic: "",
        difficulty: getDifficulty(),
        classificationStatus: "needs-review",
        classificationSource: "curriculum-unavailable"
      };
    }
  }

  function normalizeText(value) {
    return String(value || "").replace(/[\u00a0\t]+/g, " ").replace(/\s+/g, " ").trim();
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
    window.__PCS_TEST_HOOKS__ = {
      getCurriculumMetadata, loadCurriculumData, getProblemTitle, getProblemSlug,
      isConfirmedAcceptedSubmission
    };
  }

  console.info("[Code-push] AlgoMaster integration loaded. Waiting for accepted submissions.");
})();
