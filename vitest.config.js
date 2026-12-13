import { defineConfig } from 'vitest/config'

// Отдельный конфиг, чтобы тесты не подтягивали плагины интерфейса из vite.config.js.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
})
