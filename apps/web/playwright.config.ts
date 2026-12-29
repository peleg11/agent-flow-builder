import { defineConfig, devices } from "@playwright/test";

const port = 5173;

export default defineConfig({
  testDir: "e2e",
  // A stray test.only would silently skip the rest of the suite in CI.
  forbidOnly: !!process.env.CI,
  // In CI, "github" turns failures into annotations on the PR, and "list" prints each test by name.
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${String(port)}`,
    trace: "retain-on-failure",
  },
  // Chromium only, for a faster CI. Add other browsers when there's a reason to.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Playwright starts both servers and waits for them. Locally it reuses ones you already run.
  // The API needs a migrated database: `just e2e` sets that up first.
  webServer: [
    {
      command: "uv run fastapi run --host 127.0.0.1 --port 8000",
      cwd: "../api",
      url: "http://127.0.0.1:8000/health",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `pnpm dev --port ${String(port)} --strictPort`,
      url: `http://localhost:${String(port)}`,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
