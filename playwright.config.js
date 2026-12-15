import { defineConfig } from '@playwright/test';

const externalURL = process.env.GIWN_TEST_URL?.trim();
const baseURL = externalURL || 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './test/browser',
  timeout: externalURL ? 90000 : 45000,
  workers: 2,
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'small-mobile',
      use: { viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: externalURL ? undefined : {
    command: 'node test/serve-built.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
