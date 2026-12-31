import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/**/*.test.ts", "sites/**/src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["packages/*/src/**/*.ts", "sites/*/src/**/*.ts"],
      // content.config.ts depende de astro:content e é verificado pelo build, não pelo Vitest.
      exclude: ["**/*.test.ts", "**/index.ts", "**/content.config.ts"],
      thresholds: { lines: 70, functions: 70, branches: 70, statements: 70 },
    },
  },
});
