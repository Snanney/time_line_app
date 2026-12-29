import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:4173/time_line_app/";
const inCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: inCi,
  retries: inCi ? 1 : 0,
  reporter: inCi ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: url, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
  ],
  // Tests the production build, so run `npm run build` first
  webServer: { command: "npm run preview -- --strictPort", url, reuseExistingServer: !inCi },
});
