import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import ts from "typescript";

const manifest = JSON.parse(readFileSync("hacs.json", "utf8"));
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const filename = "lovelace-ledvance-lights.js";
assert.equal(manifest.filename, filename);
assert.deepEqual(readdirSync("dist"), [filename]);
const bytes = readFileSync("dist/" + filename);
const code = bytes.toString("utf8");
const revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
assert.match(revision, /^[0-9a-f]{40}$/);
assert.ok(code.includes("[LEDVANCE Lights] Version " + pkg.version + " · Build " + revision));
assert.ok(code.includes("ledvance-lights-card"));
assert.ok(!/sourceMappingURL\s*=/.test(code));
const source = ts.createSourceFile(filename, code, ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS);
assert.equal(source.parseDiagnostics.length, 0);
function visit(node) {
  assert.ok(!ts.isImportDeclaration(node), "External static import");
  assert.ok(!(ts.isExportDeclaration(node) && node.moduleSpecifier), "External re-export");
  assert.ok(!(ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword), "Dynamic import");
  ts.forEachChild(node, visit);
}
visit(source);
const licenseText = (file) => readFileSync(file, "utf8").trim().replace(/\*\//g, "* /");
assert.ok(code.includes(licenseText("LICENSE")), "Missing project license");
for (const [path, metadata] of Object.entries(lock.packages)) {
  if (!path || metadata.dev) continue;
  const files = readdirSync(path).filter(name => /^licen[cs]e(?:\..+)?$/i.test(name));
  assert.ok(code.includes(path + "@" + metadata.version), "Missing attribution: " + path);
  if (!files.length) {
    assert.equal(path, "node_modules/@lit-labs/ssr-dom-shim", "Unexpected missing license");
    assert.equal(metadata.version, "1.6.0", "Unreviewed SSR shim version");
    assert.ok(code.includes(licenseText("licenses/lit-ssr-dom-shim-1.6.0.txt")), "Missing upstream SSR shim license");
    continue;
  }
  for (const file of files) assert.ok(code.includes(licenseText(path + "/" + file)), "Missing license text: " + path + "/" + file);
}
console.log("Single-file package verified:", filename, bytes.length, "bytes");
console.log("SHA-256:", createHash("sha256").update(bytes).digest("hex"));
