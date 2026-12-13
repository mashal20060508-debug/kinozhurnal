import { afterEach, beforeEach, vi } from 'vitest'
import { createMemoryStorage } from './helpers/memoryStorage.js'

beforeEach(() => {
  globalThis.localStorage = createMemoryStorage()
})

afterEach(() => {
  vi.useRealTimers()
  delete globalThis.localStorage
})
