import { defineConfig } from "vite";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";

const version = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")).version as string;
function sourceRevision(): string {
  try {
    const revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (/^[0-9a-f]{40}$/.test(revision)) return revision;
  } catch { /* Source archives without Git metadata are development builds. */ }
  return "unknown";
}

// Include complete license texts in the sole file installed by HACS.
// Cover the locked production dependency tree, including packages not bundled.
function licenseBanner(): string {
  const lock = JSON.parse(readFileSync(new URL("./package-lock.json", import.meta.url), "utf8")) as {
    packages: Record<string, { version?: string; dev?: boolean }>;
  };
  const notices = [
    "Project license: lovelace-ledvance-lights",
    readFileSync(new URL("./LICENSE", import.meta.url), "utf8").trim(),
  ];
  for (const [path, metadata] of Object.entries(lock.packages).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    if (!path || metadata.dev) continue;
    const directory = new URL("./" + path + "/", import.meta.url);
    const files = readdirSync(directory).filter(name => /^licen[cs]e(?:\..+)?$/i.test(name)).sort();
    notices.push(path + "@" + metadata.version);
    if (!files.length) {
      // npm omits this monorepo license; use the upstream license at the exact package tag.
      if (path !== "node_modules/@lit-labs/ssr-dom-shim" || metadata.version !== "1.6.0") {
        throw new Error("Missing dependency license: " + path);
      }
      notices.push(readFileSync(new URL("./licenses/lit-ssr-dom-shim-1.6.0.txt", import.meta.url), "utf8").trim());
      continue;
    }
    for (const file of files) notices.push(readFileSync(new URL(file, directory), "utf8").trim());
  }
  return "/*! @license\n" + notices.join("\n\n").replace(/\*\//g, "* /") + "\n*/\n";
}

export default defineConfig({
  plugins: [{
    name: "ledvance-distribution-licenses",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const banner = licenseBanner();
      for (const output of Object.values(bundle)) {
        if (output.type === "chunk") output.code = banner + output.code;
      }
    },
  }],
  define: {
    __LDV_VERSION__: JSON.stringify(version),
    __LDV_REVISION__: JSON.stringify(sourceRevision()),
  },
  build: { lib: { entry: "src/ledvance-card.ts", formats: ["es"], fileName: () => "lovelace-ledvance-lights.js" }, target: "es2022" }
});
