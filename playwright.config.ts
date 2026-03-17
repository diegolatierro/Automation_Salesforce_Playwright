import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
 
dotenv.config();
 
export default defineConfig({
  testDir: './src/tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
  ],
  timeout: 60_000,
  expect: { timeout: 15_000 },
 
  use: {
    baseURL: process.env.SF_BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // storageState is set per-project below, NOT globally
    // so the setup project doesn't try to read a file that doesn't exist yet
  },
 
  projects: [
    // Runs first — logs in and writes config/session.json
    {
      name: 'setup',
      testMatch: '**/auth.setup.ts',
    },
 
    // All other tests — reads the saved session
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: './config/session.json',
      },
      dependencies: ['setup'],
    },
  ],
});