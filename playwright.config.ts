import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 2,
  workers: process.env.CI ? 2 : 2,
  reporter: [
    ['html'],
    ['./src/reporters/ai-failure-reporter.ts'],
  ],
  use: {
    baseURL: env.baseURL,
    navigationTimeout: 45000,
    actionTimeout: 30000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\\.setup\\.spec\\.ts/,
    },
    {
      name: 'api',
      testMatch: /\\.api\\.spec\\.ts/,
    },
    {
      name: 'api-mocking',
      testMatch: /apiMocking\\.spec\\.ts/,
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      testIgnore: [/auth\\.setup\\.spec\\.ts/, /\\.api\\.spec\\.ts/],
    },
    {
      name: 'firefox',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Firefox'],
        storageState: 'playwright/.auth/user.json',
      },
      testIgnore: [/auth\\.setup\\.spec\\.ts/, /\\.api\\.spec\\.ts/],
    },
  ],
});
