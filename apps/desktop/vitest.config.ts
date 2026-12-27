// SPDX-License-Identifier: MIT
import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    globals: false,
  },
  resolve: { alias: { content: resolve(__dirname, "../../content"), shared: resolve(__dirname, "src/shared") } },
});
