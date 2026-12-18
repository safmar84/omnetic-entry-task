import {defineConfig, devices} from '@playwright/test';

// End-to-end tests in Chromium (decision 7.1). The backend must be running: `docker compose up -d`.
// The frontend dev server is started when it is not running yet. BASE_URL points the tests at
// another running frontend instead.
const baseURL = process.env.BASE_URL ?? 'http://localhost:5173';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL,
    actionTimeout: 5_000,
    trace: 'retain-on-failure',
  },
  projects: [{name: 'chromium', use: {...devices['Desktop Chrome']}}],
  webServer: process.env.BASE_URL
    ? undefined
    : {command: 'npm start', url: baseURL, reuseExistingServer: true},
});
