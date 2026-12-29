import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4329';

export default defineConfig({
  reporter: [['list'], ['junit', { outputFile: 'test-results/playwright.xml' }]],
  testDir: './e2e',
  use: {
    baseURL,
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    locale: 'fr-FR',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: 'npm run start -- --configuration production --host 127.0.0.1 --port 4329',
    url: baseURL,
    timeout: 120000,
  },
});
