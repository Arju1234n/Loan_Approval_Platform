// Playwright configuration for CreditWise end-to-end verification
// Run against a running stack (e.g. `docker compose up` or local 3-service dev)
// Usage: npx playwright test --config=tests/e2e/playwright.config.js

const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: '.',
  timeout: 60000,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
});
