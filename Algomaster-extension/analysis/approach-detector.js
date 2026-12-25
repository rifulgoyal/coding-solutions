(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.CodePushApproachDetector = api;
})(globalThis, function () {
  function getNodeType(node) { return node && (node.nodeType || node._type || ""); }
  function getCallableName(node) {
    if (!node || typeof node !== "object") return "";
    const type = getNodeType(node);
    if (type === "Name") return String(node.id || "").toLowerCase();
    if (type === "Attribute") return String(node.attr || "").toLowerCase();
    return "";
  }
  function inspectAst(tree) {
    const names = new Set(), calls = new Set(), imports = new Set(), functions = new Set(), calledFunctions = new Set();
    let maxLoopDepth = 0, hasWhile = false;
    function visit(value, loopDepth) {
      if (Array.isArray(value)) { for (const item of value) visit(item, loopDepth); return; }
      if (!value || typeof value !== "object") return;
      const type = getNodeType(value);
      const nestedDepth = ["For", "AsyncFor", "While"].includes(type) ? loopDepth + 1 : loopDepth;
      maxLoopDepth = Math.max(maxLoopDepth, nestedDepth);
      if (type === "While") hasWhile = true;
      if (type === "Name" && value.id) names.add(String(value.id).toLowerCase());
      if (type === "FunctionDef" || type === "AsyncFunctionDef") if (value.name) functions.add(String(value.name).toLowerCase());
      if (type === "Call") { const name = getCallableName(value.func); if (name) { calls.add(name); calledFunctions.add(name); } }
      if (type === "Import") for (const item of value.names || []) if (item.name) imports.add(String(item.name).toLowerCase());
      if (type === "ImportFrom" && value.module) imports.add(String(value.module).toLowerCase());
      for (const key of Object.keys(value)) {
        if (["nodeType", "lineno", "col_offset", "end_lineno", "end_col_offset"].includes(key)) continue;
        visit(value[key], nestedDepth);
      }
    }
    visit(tree, 0);
    const pointerNames = ["left", "right", "low", "high", "start", "end", "i", "j"];
    const maximumNames = ["first", "second", "third", "max1", "max2", "max3", "maximum1", "maximum2", "maximum3"];
    const pointerCount = pointerNames.filter(name => names.has(name)).length;
    const maximumCount = maximumNames.filter(name => names.has(name)).length;
    return {
      sorting: calls.has("sort") || calls.has("sorted"),
      hashMap: calls.has("dict") || calls.has("get") || calls.has("setdefault") || calls.has("defaultdict") || imports.has("collections"),
      heap: imports.has("heapq") || calls.has("heappush") || calls.has("heappop") || calls.has("heapify"),
      nestedLoops: maxLoopDepth >= 2,
      twoPointers: pointerCount >= 2 && (maxLoopDepth > 0 || hasWhile),
      threeMaxima: maximumCount >= 3,
      recursion: [...functions].some(name => calledFunctions.has(name)),
      dynamicProgramming: names.has("dp") || names.has("memo") || calls.has("lru_cache")
    };
  }
  const RULES = [
    { phrases: ["sorting", "sort"], feature: "sorting", weight: 1 },
    { phrases: ["track three maximum", "three maximum", "three max"], feature: "threeMaxima", weight: 1 },
    { phrases: ["hash map", "hashmap", "dictionary"], feature: "hashMap", weight: 0.95 },
    { phrases: ["heap", "priority queue"], feature: "heap", weight: 0.95 },
    { phrases: ["two pointer", "two pointers"], feature: "twoPointers", weight: 0.9 },
    { phrases: ["brute force", "brute-force"], feature: "nestedLoops", weight: 0.8 },
    { phrases: ["recursion", "recursive"], feature: "recursion", weight: 0.85 },
    { phrases: ["dynamic programming", "tabulation", "memoization"], feature: "dynamicProgramming", weight: 0.85 }
  ];
  function detect(code, catalogue, parsePython) {
    const headings = Array.isArray(catalogue) ? [...new Set(catalogue.map(value => String(value || "").trim()).filter(Boolean))] : [];
    const neutralName = "Approach " + (headings.length + 1);
    if (typeof parsePython !== "function") return { name: neutralName, catalogueLabel: null, confidence: "low", evidence: [], reason: "python-parser-unavailable" };
    let features;
    try { features = inspectAst(parsePython(String(code || ""), { comments: false })); }
    catch (_) { return { name: neutralName, catalogueLabel: null, confidence: "low", evidence: [], reason: "python-parse-error" }; }
    const matches = [];
    for (const heading of headings) {
      const normalized = heading.toLowerCase().replace(/^approach\s+\d+\s*:\s*/, "");
      for (const rule of RULES) {
        if (rule.phrases.some(phrase => normalized.includes(phrase)) && features[rule.feature]) {
          matches.push({ heading, rule, name: normalized.replace(/\s*\([^)]*\)\s*$/, "").trim() });
          break;
        }
      }
    }
    matches.sort((a, b) => b.rule.weight - a.rule.weight);
    if (!matches.length) {
      return { name: neutralName, catalogueLabel: null, confidence: "low", evidence: Object.keys(features).filter(key => features[key]), features };
    }
    const match = matches[0];
    return { name: match.name.replace(/\b\w/g, character => character.toUpperCase()), catalogueLabel: match.heading, confidence: match.rule.weight >= 0.95 ? "high" : "medium", evidence: [match.rule.feature], features };
  }
  return { inspectAst, detect };
});