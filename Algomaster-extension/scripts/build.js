const esbuild = require("esbuild");
const fs = require("node:fs");
const path = require("node:path");

const extensionRoot = path.resolve(__dirname, "..");
const output = path.join(extensionRoot, "vendor", "python-ast.mjs");

fs.mkdirSync(path.dirname(output), { recursive: true });
esbuild.buildSync({
  stdin: {
    contents: 'import { parse } from "py-ast"; export { parse };',
    resolveDir: extensionRoot,
    sourcefile: "python-ast-entry.js",
  },
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["chrome120"],
  outfile: output,
  legalComments: "inline",
});
console.log("Built the bundled Python AST parser.");
