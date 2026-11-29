import { defineConfig, devices } from "@playwright/test";

const API_TESTS = /tests[\\/]api[\\/].*\.spec\.ts$/;

export default defineConfig({
  testDir: "./playwright/tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: [
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "playwright-report/results.json" }],
    ["list"],
  ],
  use: {
    baseURL: "https://automationexercise.com",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", testIgnore: API_TESTS, use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", testIgnore: API_TESTS, use: { ...devices["Desktop Firefox"] } },
    { name: "api", testMatch: API_TESTS },
  ],
});
