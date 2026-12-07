// Единственное место доступа к localStorage.
// Ключ всегда содержит userId: данные каждого пользователя лежат отдельно.
// userId передаёт вызывающий код (id из сессии, см. auth.js).
export const SCHEMA_VERSION = 1

const KEY_PREFIX = 'kinosurnal:v1:user:'
const KEY_SUFFIX = ':films'

export class StorageError extends Error {
  constructor(message, code = 'storage') {
    super(message)
    this.name = 'StorageError'
    this.code = code
  }
}

export function getStorageKey(userId) {
  return `${KEY_PREFIX}${userId}${KEY_SUFFIX}`
}

function getStore() {
  try {
    const store = globalThis.localStorage
    if (!store) throw new Error('localStorage is unavailable')
    return store
  } catch {
    throw new StorageError(
      'Браузер запретил доступ к локальному хранилищу. Проверьте настройки приватности.',
      'unavailable',
    )
  }
}

function isStoredFilm(value) {
  return Boolean(value) && typeof value === 'object' && typeof value.id === 'string' && typeof value.title === 'string'
}

// Повреждённые данные не затираем: копируем в отдельный ключ и очищаем рабочий.
function quarantine(store, key, raw) {
  try {
    store.setItem(`${key}:corrupt-${Date.now()}`, raw)
    store.removeItem(key)
  } catch {
    // Карантин вспомогательный: если не удалось, основная ошибка всё равно будет показана.
  }
}

function readFilms(store, key) {
  let raw

  try {
    raw = store.getItem(key)
  } catch {
    throw new StorageError('Не удалось прочитать дневник из локального хранилища.', 'read')
  }

  if (!raw) return { films: [], warning: null }

  let parsed

  try {
    parsed = JSON.parse(raw)
  } catch {
    quarantine(store, key, raw)
    return {
      films: [],
      warning: 'Данные дневника повреждены, поэтому список показан пустым. Исходная копия сохранена в хранилище.',
    }
  }

  if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION || !Array.isArray(parsed.films)) {
    quarantine(store, key, raw)
    return {
      films: [],
      warning: 'Данные дневника в неизвестном формате, поэтому список показан пустым. Исходная копия сохранена в хранилище.',
    }
  }

  return { films: parsed.films.filter(isStoredFilm), warning: null }
}

function writeFilms(store, key, films) {
  const payload = JSON.stringify({ schemaVersion: SCHEMA_VERSION, films })

  try {
    store.setItem(key, payload)
  } catch (error) {
    const isQuota = error && (error.name === 'QuotaExceededError' || error.code === 22)
    throw new StorageError(
      isQuota
        ? 'В локальном хранилище закончилось место. Удалите несколько записей и повторите.'
        : 'Не удалось сохранить изменения в локальном хранилище.',
      isQuota ? 'quota' : 'write',
    )
  }
}

export function listFilms(userId) {
  const store = getStore()
  return readFilms(store, getStorageKey(userId))
}

export function addFilm(film, userId) {
  const store = getStore()
  const key = getStorageKey(userId)
  const { films } = readFilms(store, key)
  const next = [film, ...films]
  writeFilms(store, key, next)
  return next
}

export function updateFilm(id, patch, userId) {
  const store = getStore()
  const key = getStorageKey(userId)
  const { films } = readFilms(store, key)
  const updatedAt = new Date().toISOString()
  const next = films.map((film) => (film.id === id ? { ...film, ...patch, id: film.id, updatedAt } : film))
  writeFilms(store, key, next)
  return next
}

export function deleteFilm(id, userId) {
  const store = getStore()
  const key = getStorageKey(userId)
  const { films } = readFilms(store, key)
  const next = films.filter((film) => film.id !== id)
  writeFilms(store, key, next)
  return next
}
