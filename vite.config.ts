import { defineConfig } from "vite";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const version = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")).version as string;
function sourceRevision(): string {
  try {
    const revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (/^[0-9a-f]{40}$/.test(revision)) return revision;
  } catch { /* Source archives without Git metadata are development builds. */ }
  return "unknown";
}

export default defineConfig({
  define: {
    __LDV_VERSION__: JSON.stringify(version),
    __LDV_REVISION__: JSON.stringify(sourceRevision()),
  },
  build: { lib: { entry: "src/ledvance-card.ts", formats: ["es"], fileName: () => "lovelace-ledvance-lights.js" }, target: "es2022" }
});
