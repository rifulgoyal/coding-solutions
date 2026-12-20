const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const popup = fs.readFileSync(path.join(root, "popup/popup.html"), "utf8");
const versionFile = fs.readFileSync(path.join(root, "VERSION.txt"), "utf8");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");

assert.equal(manifest.version, "1.6.0");
assert.equal(manifest.version_name, "1.6.0");
assert.equal(manifest.name, "Code-push");
assert.match(popup, /Code-push · v1\.6\.0/);
assert.match(versionFile, /^Code-push\s+Version: 1\.6\.0/m);
assert.match(readme, /Main Topic.*Subtopic.*Problem/s);
assert.deepEqual(manifest.web_accessible_resources[0].resources, [
  "data/algomaster-curriculum-extraction.json"
]);

for (const size of ["16", "32", "48", "128"]) {
  const iconPath = manifest.icons[size];
  assert.ok(iconPath, \`manifest should define the \${size}px icon\`);
  assert.ok(fs.existsSync(path.join(root, iconPath)), \`missing \${size}px icon: \${iconPath}\`);
}
console.log("Code-push release metadata: 15 checks passed.");
