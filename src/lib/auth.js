// Mock-авторизация для ИДЗ1: форма, пользователи и сессия живут только в localStorage.
// Внешних систем нет, пароль не защищён по-настоящему (см. ARCHITECTURE.md, «Ограничения»).
import { getStorageKey } from './storage.js'

export const AUTH_SCHEMA_VERSION = 1
export const LOGIN_MIN = 3
export const LOGIN_MAX = 30
export const PASSWORD_MIN = 4
export const PASSWORD_MAX = 64

const USERS_KEY = 'kinosurnal:v1:users'
const SESSION_KEY = 'kinosurnal:v1:session'
// Id, под которым данные лежали до появления входа (v1 без авторизации).
const LEGACY_USER_ID = 'local'
// Имитация сетевого запроса: форма показывает «Входим…», как с настоящим сервером.
const FAKE_LATENCY_MS = 450

export class AuthError extends Error {
  constructor(message, code = 'auth') {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
}

function getStore() {
  try {
    const store = globalThis.localStorage
    if (!store) throw new Error('localStorage is unavailable')
    return store
  } catch {
    throw new AuthError(
      'Браузер запретил доступ к локальному хранилищу. Проверьте настройки приватности.',
      'unavailable',
    )
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `user-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

// Заглушка вместо настоящего хеширования: пароль не лежит в хранилище открытым текстом,
// но защитой это не является.
function mockHash(login, password) {
  const input = `kinosurnal:${login}:${password}`
  let hash = 5381
  for (let index = 0; index < input.length; index += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(index)) | 0
  }
  return (hash >>> 0).toString(16)
}

export function normalizeLogin(login) {
  return String(login ?? '').trim().toLowerCase()
}

export function validateCredentials(draft, mode) {
  const errors = {}
  const login = String(draft.login ?? '').trim()
  const password = String(draft.password ?? '')

  if (!login) errors.login = 'Введите логин'
  else if (mode === 'register' && login.length < LOGIN_MIN) errors.login = `Не короче ${LOGIN_MIN} символов`
  else if (login.length > LOGIN_MAX) errors.login = `Не больше ${LOGIN_MAX} символов`

  if (!password) errors.password = 'Введите пароль'
  else if (mode === 'register' && password.length < PASSWORD_MIN) {
    errors.password = `Не короче ${PASSWORD_MIN} символов`
  } else if (password.length > PASSWORD_MAX) errors.password = `Не больше ${PASSWORD_MAX} символов`

  return errors
}

function readUsers(store) {
  let raw

  try {
    raw = store.getItem(USERS_KEY)
  } catch {
    throw new AuthError('Не удалось прочитать список пользователей.', 'read')
  }

  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    if (parsed?.schemaVersion === AUTH_SCHEMA_VERSION && Array.isArray(parsed.users)) {
      return parsed.users.filter((user) => user && typeof user.id === 'string' && typeof user.login === 'string')
    }
  } catch {
    // Падаем в карантин ниже.
  }

  try {
    store.setItem(`${USERS_KEY}:corrupt-${Date.now()}`, raw)
    store.removeItem(USERS_KEY)
  } catch {
    // Карантин вспомогательный.
  }
  return []
}

function writeUsers(store, users) {
  try {
    store.setItem(USERS_KEY, JSON.stringify({ schemaVersion: AUTH_SCHEMA_VERSION, users }))
  } catch {
    throw new AuthError('Не удалось сохранить пользователя в локальном хранилище.', 'write')
  }
}

function writeSession(store, userId) {
  try {
    store.setItem(SESSION_KEY, JSON.stringify({ userId }))
  } catch {
    throw new AuthError('Не удалось запомнить вход в локальном хранилище.', 'write')
  }
}

function publicUser(user) {
  return { id: user.id, login: user.login }
}

// Записи, сделанные до появления входа (ключ `local`), достаются первому зарегистрированному.
function claimLegacyFilms(store, userId) {
  try {
    const legacyKey = getStorageKey(LEGACY_USER_ID)
    const raw = store.getItem(legacyKey)
    if (!raw) return
    store.setItem(getStorageKey(userId), raw)
    store.removeItem(legacyKey)
  } catch {
    // Перенос не критичен: данные `local` остаются на месте.
  }
}

// Текущий пользователь по сессии или null. Сессия переживает перезагрузку страницы.
export function getSessionUser() {
  const store = getStore()

  try {
    const raw = store.getItem(SESSION_KEY)
    if (!raw) return null
    const { userId } = JSON.parse(raw)
    const user = readUsers(store).find((item) => item.id === userId)
    return user ? publicUser(user) : null
  } catch {
    return null
  }
}

export async function register({ login, password }) {
  const store = getStore()
  await wait(FAKE_LATENCY_MS)

  const errors = validateCredentials({ login, password }, 'register')
  if (errors.login || errors.password) throw new AuthError(errors.login ?? errors.password, 'validation')

  const users = readUsers(store)
  const normalized = normalizeLogin(login)
  if (users.some((user) => normalizeLogin(user.login) === normalized)) {
    throw new AuthError('Такой логин уже занят', 'exists')
  }

  const user = {
    id: makeId(),
    login: String(login).trim(),
    passwordHash: mockHash(normalized, password),
    createdAt: new Date().toISOString(),
  }

  const isFirstUser = users.length === 0
  writeUsers(store, [...users, user])
  if (isFirstUser) claimLegacyFilms(store, user.id)
  writeSession(store, user.id)
  return publicUser(user)
}

export async function login({ login: loginValue, password }) {
  const store = getStore()
  await wait(FAKE_LATENCY_MS)

  const normalized = normalizeLogin(loginValue)
  const user = readUsers(store).find((item) => normalizeLogin(item.login) === normalized)

  if (!user || user.passwordHash !== mockHash(normalized, password)) {
    throw new AuthError('Неверный логин или пароль', 'credentials')
  }

  writeSession(store, user.id)
  return publicUser(user)
}

export function logout() {
  try {
    getStore().removeItem(SESSION_KEY)
  } catch {
    // Если хранилище недоступно, сессии и так нет.
  }
}
