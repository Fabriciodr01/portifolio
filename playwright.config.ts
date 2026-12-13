import { defineConfig, devices } from '@playwright/test'

const port = 4173
export const BASE = '/portifolio/'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'light', use: { ...devices['Desktop Chrome'], colorScheme: 'light' } },
    { name: 'dark', use: { ...devices['Desktop Chrome'], colorScheme: 'dark' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], colorScheme: 'light' } },
  ],
  webServer: {
    command: 'node scripts/preview.mjs',
    url: `http://localhost:${port}${BASE}`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(port), NUXT_APP_BASE_URL: BASE },
  },
})
