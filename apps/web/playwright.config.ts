import { defineConfig, devices } from '@playwright/test';

/**
 * E2E/smoke tests run against the real static export (`pnpm build` first),
 * served the same way GitHub Pages serves it (base path /zarf).
 */
// Override with E2E_PORT when several worktrees run e2e at once: with reuseExistingServer a
// shared port silently tests another checkout's build.
const PORT = Number(process.env.E2E_PORT ?? 4174);
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/zarf-akustik';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}${BASE_PATH}/`,
    trace: 'retain-on-failure',
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `node scripts/serve-out.mjs ${PORT}`,
    url: `http://localhost:${PORT}${BASE_PATH}/tr/`,
    env: { NEXT_PUBLIC_BASE_PATH: BASE_PATH },
    reuseExistingServer: !process.env.CI,
  },
});
