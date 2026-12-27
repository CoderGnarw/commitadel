// SPDX-License-Identifier: MIT
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

// Commitadel renderer: React + TS + Vite. Content JSON and shared types resolve
// from the monorepo root (same mapping as tsconfig paths).
export default defineConfig({
  root: "src/renderer",
  base: "./",
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, "dist/renderer"),
    emptyOutDir: true,
    target: "chrome120",
  },
  server: {
    port: 5173,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: true,
    port: 4173,
  },
  resolve: {
    alias: {
      content: resolve(__dirname, "../../content"),
      shared: resolve(__dirname, "src/shared"),
    },
  },
  optimizeDeps: { exclude: ["better-sqlite3", "electron"] },
});
