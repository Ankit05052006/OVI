import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 180_000,
  expect: { timeout: 15_000 },
  reporter: [['line']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8081',
    headless: true,
    trace: 'off',
  },
  webServer: {
    command: 'pnpm exec expo start --web --port 8081',
    url: 'http://127.0.0.1:8081',
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      BROWSER: 'none',
      CI: '1',
      EXPO_PUBLIC_API_URL: 'http://127.0.0.1:8081',
      // Browser tests cover the full module set. Release builds do not set this.
      EXPO_PUBLIC_PREVIEW_FEATURES: '1',
    },
  },
});
