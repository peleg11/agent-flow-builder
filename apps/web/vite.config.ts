import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  server: {
    // The browser calls the API on the page's own origin, so the API needs no CORS setup.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        // The API serves /workflows, not /api/workflows.
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  test: {
    environment: "jsdom",
    // Only unit tests. Playwright runs e2e/ in a real browser.
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test-setup.ts"],
    // Testing Library only unmounts between tests when afterEach is global.
    globals: true,
  },
});
