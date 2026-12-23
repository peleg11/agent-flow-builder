import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    // Only unit tests. Playwright runs e2e/ in a real browser.
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test-setup.ts"],
    // Testing Library only unmounts between tests when afterEach is global.
    globals: true,
  },
});
