import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { ENV } from './src/utils/env';

export const AUTH_FILE = path.resolve(__dirname, 'playwright/.auth/user.json');
const API_TEST_PATTERN = /.*\/api\/.*\.spec\.ts/;

/**
 * Playwright configuration for SauceDemo E-commerce Test Automation
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: ENV.baseUrl,
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'api',
      testMatch: API_TEST_PATTERN,
    },
    {
      name: 'chromium',
      testIgnore: API_TEST_PATTERN,
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testIgnore: API_TEST_PATTERN,
      use: {
        ...devices['Desktop Firefox'],
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testIgnore: API_TEST_PATTERN,
      use: {
        ...devices['Desktop Safari'],
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      testIgnore: API_TEST_PATTERN,
      use: {
        ...devices['Pixel 5'],
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
    },
  ],
});
