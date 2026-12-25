const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const popup = fs.readFileSync(path.join(root, "popup/popup.html"), "utf8");
const versionFile = fs.readFileSync(path.join(root, "VERSION.txt"), "utf8");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const background = fs.readFileSync(path.join(root, "background/background.js"), "utf8");

assert.equal(manifest.version, "1.8.0");
assert.equal(manifest.version_name, "1.8.0");
assert.equal(manifest.name, "Code-push");
assert.equal(manifest.background.type, "module", "service worker must use the module environment");
assert.ok(background.startsWith('import { parse as parsePython } from "../vendor/python-ast.mjs";'));
assert.equal(background.includes("await import("), false, "service worker must not use dynamic import()");
assert.match(popup, /Code-push · v1\.8\.0/);
assert.match(versionFile, /^Code-push\s+Version: 1\.8\.0/m);
assert.match(readme, /Main Topic.*Subtopic.*Problem/s);
assert.deepEqual(manifest.web_accessible_resources[0].resources, [
  "data/algomaster-curriculum-extraction.json"
]);

for (const size of ["16", "32", "48", "128"]) {
  const iconPath = manifest.icons[size];
  assert.ok(iconPath);
  assert.ok(fs.existsSync(path.join(root, iconPath)));
}
console.log("Code-push release metadata: 15 checks passed.");
