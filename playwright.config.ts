import { defineConfig } from "@playwright/test";
const preview = process.env.FLOWKIT_PREVIEW_URL;
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: preview || "http://127.0.0.1:4319",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    },
  },
  webServer: preview ? undefined : {
    command: "npm run dev",
    url: "http://127.0.0.1:4319",
    reuseExistingServer: true,
  },
});
