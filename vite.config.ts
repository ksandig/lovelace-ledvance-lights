import { defineConfig } from "vite";
export default defineConfig({
  build: { lib: { entry: "src/ledvance-card.ts", formats: ["es"], fileName: () => "lovelace-ledvance-lights.js" }, target: "es2022" }
});
