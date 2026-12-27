const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  outputDir: '../test-results',
  reporter: [['list'], ['allure-playwright', { resultsDir: 'allure-results' }]],
  use: { baseURL: process.env.BASE_URL || 'http://localhost:3000', screenshot: 'only-on-failure', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  webServer: process.env.BASE_URL ? undefined : { command: 'node ../app/server.js', url: 'http://localhost:3000', reuseExistingServer: false }
});
