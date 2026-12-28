import { defineConfig } from '@playwright/test';

const API_PORT = 5100;
const WEB_PORT = 5273;

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    // Uses the installed Microsoft Edge; set E2E_BROWSER=chromium (after `npx playwright install chromium`) on CI.
    channel: process.env.E2E_BROWSER === 'chromium' ? undefined : (process.env.E2E_BROWSER || 'msedge'),
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node ../server/e2e/server.mjs',
      url: `http://localhost:${API_PORT}/api/v1/health`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      env: { VITE_API_BASE_URL: `http://localhost:${API_PORT}/api/v1` },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
