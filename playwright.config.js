import { defineConfig } from '@playwright/test'

// Smoke-тест проверяет уже опубликованный сайт. Адрес передаётся в SMOKE_URL.
export default defineConfig({
  testDir: 'tests/smoke',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
})
