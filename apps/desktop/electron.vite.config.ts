// SPDX-License-Identifier: MIT
import { defineConfig } from "vite";
import { resolve } from "node:path";

// Electron main + preload. Bundles workspace TS (content-loader, content-schema)
// into plain JS; keeps electron + better-sqlite3 external.
export default defineConfig({
  build: {
    outDir: "./dist",
    emptyOutDir: false,
    target: "node20",
    ssr: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/main/index.ts"),
        preload: resolve(__dirname, "src/preload/index.ts"),
      },
      output: { entryFileNames: "[name]/index.js", format: "es" },
      external: ["electron", "better-sqlite3"],
    },
  },
  resolve: {
    alias: {
      content: resolve(__dirname, "../../content"),
      shared: resolve(__dirname, "src/shared"),
    },
  },
});
