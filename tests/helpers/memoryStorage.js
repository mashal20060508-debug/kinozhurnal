// Подмена localStorage для тестов в Node: хранилище в памяти.
// Каждый вызов installMemoryStorage() даёт чистое хранилище («новый браузер»).
export function installMemoryStorage() {
  const data = new Map()

  const storage = {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      data.set(key, String(value))
    },
    removeItem: (key) => {
      data.delete(key)
    },
    clear: () => data.clear(),
    key: (index) => [...data.keys()][index] ?? null,
    get length() {
      return data.size
    },
  }

  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  })

  return {
    storage,
    keys: () => [...data.keys()],
    raw: (key) => data.get(key),
    // Записать «сырое» значение мимо приложения (например, битый JSON).
    put: (key, value) => data.set(key, value),
  }
}

// Хранилище, которое отказывается писать: как переполненный localStorage.
export function makeQuotaFull(store) {
  store.storage.setItem = () => {
    const error = new Error('The quota has been exceeded.')
    error.name = 'QuotaExceededError'
    throw error
  }
}

// Браузер, который запрещает доступ к localStorage (приватный режим, настройки).
export function blockStorage() {
  Object.defineProperty(globalThis, 'localStorage', {
    get() {
      throw new Error('Access denied')
    },
    configurable: true,
  })
}
