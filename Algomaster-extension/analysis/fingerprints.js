(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.CodePushFingerprints = api;
})(globalThis, function () {
  const ignoredAstFields = new Set([
    "lineno",
    "col_offset",
    "end_lineno",
    "end_col_offset",
    "comments"
  ]);

  function normalizeSource(code) {
    return String(code || "")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .trimEnd() + "\n";
  }

  function canonicalizeAst(value) {
    if (Array.isArray(value)) return value.map(canonicalizeAst);
    if (value === null || typeof value !== "object") return value;

    const result = {};
    for (const key of Object.keys(value).sort()) {
      if (ignoredAstFields.has(key)) continue;
      result[key] = canonicalizeAst(value[key]);
    }
    return result;
  }

  async function sha256(value) {
    const bytes = new TextEncoder().encode(String(value));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function compute(code, language, parsePython) {
    const normalizedSource = normalizeSource(code);
    const exactFingerprint = await sha256(normalizedSource);
    const normalizedLanguage = String(language || "").trim().toLowerCase();

    if (normalizedLanguage !== "python" && normalizedLanguage !== "python3") {
      return { exactFingerprint, astFingerprint: null, astStatus: "unsupported-language" };
    }

    try {
      if (typeof parsePython !== "function") throw new Error("Python AST parser is unavailable.");
      const ast = parsePython(normalizedSource, { comments: false });
      const structuralAst = canonicalizeAst(ast);
      return {
        exactFingerprint,
        astFingerprint: await sha256(JSON.stringify(structuralAst)),
        astStatus: "parsed"
      };
    } catch (error) {
      return {
        exactFingerprint,
        astFingerprint: null,
        astStatus: "parse-error",
        astError: String(error?.message || error)
      };
    }
  }

  return { normalizeSource, canonicalizeAst, sha256, compute };
});
