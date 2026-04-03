import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev",
    env: {
      OPENCODE_SWITCHER_APP_DATA_DIR: "./.playwright-data",
      OPENCODE_SWITCHER_LIVE_CONFIG_PATH: "./.playwright-data/live/opencode.json",
    },
    port: 3000,
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
