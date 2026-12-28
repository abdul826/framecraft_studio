import { defineConfig } from '@playwright/test';

// Production-like smoke run: the built app is served by `vite preview` with the same security headers
// as vercel.json and a same-origin /api proxy to the backend (how Vercel forwards /api to Render).
const API_PORT = 5100;
const WEB_PORT = 5273;

export default defineConfig({
  testDir: './e2e-prod',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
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
      command: `npm run build && npx vite preview --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      env: { VITE_API_BASE_URL: '/api/v1', PREVIEW_API_TARGET: `http://localhost:${API_PORT}` },
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
