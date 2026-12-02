import { defineConfig, devices } from '@playwright/test';

// Tests open built HTML files straight from disk, the same way the app is used.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: [['list']],
  use: { ...devices['Desktop Chrome'] },
});
