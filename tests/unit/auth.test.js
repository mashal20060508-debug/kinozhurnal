import { beforeEach, describe, expect, it } from 'vitest'
import { blockStorage, installMemoryStorage } from '../helpers/memoryStorage.js'
import {
  AuthError,
  LOCK_MS,
  MAX_FAILED_ATTEMPTS,
  getSessionUser,
  legacyMockHash,
  login,
  logout,
  register,
  validateCredentials,
} from '../../src/lib/auth.js'

let store

beforeEach(() => {
  store = installMemoryStorage()
})

async function catchError(promise) {
  try {
    await promise
  } catch (error) {
    return error
  }
  return null
}

describe('validateCredentials', () => {
  it('регистрация: короткие логин и пароль — ошибки', () => {
    const errors = validateCredentials({ login: 'ab', password: '123' }, 'register')
    expect(errors.login).toBeTruthy()
    expect(errors.password).toBeTruthy()
  })

  it('регистрация: логин 3 символа и пароль 4 символа — без ошибок', () => {
    expect(validateCredentials({ login: 'abc', password: '1234' }, 'register')).toEqual({})
  })

  it('вход: пустые поля — ошибки, короткие данные допустимы', () => {
    const empty = validateCredentials({ login: '', password: '' }, 'login')
    expect(empty.login).toBeTruthy()
    expect(empty.password).toBeTruthy()
    expect(validateCredentials({ login: 'ab', password: '1' }, 'login')).toEqual({})
  })

  it('слишком длинные логин и пароль отклоняются', () => {
    const errors = validateCredentials({ login: 'а'.repeat(31), password: 'x'.repeat(65) }, 'login')
    expect(errors.login).toBeTruthy()
    expect(errors.password).toBeTruthy()
  })
})

describe('регистрация', () => {
  it('создаёт пользователя и сразу входит', async () => {
    const user = await register({ login: 'Anna', password: 'secret' })
    expect(user.login).toBe('Anna')
    expect(user.id).toBeTruthy()
    expect(getSessionUser()).toEqual(user)
  })

  it('пароль не хранится открытым текстом', async () => {
    await register({ login: 'Anna', password: 'secret' })
    const dump = store.keys().map((key) => store.raw(key)).join('\n')
    expect(dump.includes('secret')).toBe(false)
  })

  it('занятый логин отклоняется без учёта регистра', async () => {
    await register({ login: 'Anna', password: 'secret' })
    const error = await catchError(register({ login: 'ANNA', password: 'other-pass' }))
    expect(error).toBeInstanceOf(AuthError)
    expect(error.code).toBe('exists')
  })

  it('короткий пароль отклоняется на уровне модуля, пользователь не создаётся', async () => {
    const error = await catchError(register({ login: 'Anna', password: '12' }))
    expect(error.code).toBe('validation')
    expect(getSessionUser()).toBeNull()
  })
})

describe('вход и выход', () => {
  it('верный пароль: вход выполнен, логин без учёта регистра', async () => {
    const created = await register({ login: 'Anna', password: 'secret' })
    logout()
    const user = await login({ login: 'aNNa', password: 'secret' })
    expect(user.id).toBe(created.id)
  })

  it('неверный пароль и неизвестный логин дают одну и ту же ошибку', async () => {
    await register({ login: 'Anna', password: 'secret' })
    logout()
    const wrongPassword = await catchError(login({ login: 'Anna', password: 'wrong' }))
    const unknownUser = await catchError(login({ login: 'Nobody', password: 'secret' }))
    expect(wrongPassword.code).toBe('credentials')
    expect(unknownUser.code).toBe('credentials')
    expect(wrongPassword.message).toBe(unknownUser.message)
    expect(getSessionUser()).toBeNull()
  })

  it('выход убирает сессию, но не пользователя', async () => {
    await register({ login: 'Anna', password: 'secret' })
    logout()
    expect(getSessionUser()).toBeNull()
    const user = await login({ login: 'Anna', password: 'secret' })
    expect(user.login).toBe('Anna')
  })
})

describe('сессия и повреждённые данные', () => {
  it('сессия переживает «перезагрузку страницы» (то же хранилище)', async () => {
    const user = await register({ login: 'Anna', password: 'secret' })
    expect(getSessionUser()).toEqual(user)
  })

  it('сессия на несуществующего пользователя игнорируется', () => {
    store.put('kinosurnal:v1:session', JSON.stringify({ userId: 'призрак' }))
    expect(getSessionUser()).toBeNull()
  })

  it('битый список пользователей уходит в карантин, регистрация после этого работает', async () => {
    store.put('kinosurnal:v1:users', '{bad')
    expect(getSessionUser()).toBeNull()
    const user = await register({ login: 'Anna', password: 'secret' })
    expect(user.login).toBe('Anna')
    expect(store.keys().some((key) => key.includes('users:corrupt-'))).toBe(true)
  })

  it('localStorage недоступен: ошибка unavailable', async () => {
    blockStorage()
    const error = await catchError(register({ login: 'Anna', password: 'secret' }))
    expect(error).toBeInstanceOf(AuthError)
    expect(error.code).toBe('unavailable')
  })
})

describe('защита пароля и подбора', () => {
  const USERS_KEY = 'kinosurnal:v1:users'
  const ATTEMPTS_KEY = 'kinosurnal:v1:login-attempts'

  it('пароль хранится как PBKDF2-хеш с индивидуальной солью', async () => {
    await register({ login: 'Anna', password: 'samepass' })
    await register({ login: 'Boris', password: 'samepass' })
    const [anna, boris] = JSON.parse(store.raw(USERS_KEY)).users
    expect(anna.hashAlgo).toBe('pbkdf2-sha256')
    expect(anna.salt).toBeTruthy()
    expect(anna.salt).not.toBe(boris.salt)
    expect(anna.passwordHash).not.toBe(boris.passwordHash)
  })

  it('после N неудачных попыток вход блокируется, даже с верным паролем', async () => {
    await register({ login: 'Anna', password: 'secret' })
    logout()
    for (let attempt = 0; attempt < MAX_FAILED_ATTEMPTS; attempt += 1) {
      const error = await catchError(login({ login: 'Anna', password: 'wrong' }))
      expect(error.code).toBe('credentials')
    }
    const locked = await catchError(login({ login: 'Anna', password: 'secret' }))
    expect(locked.code).toBe('locked')
    expect(getSessionUser()).toBeNull()
  }, 20000)

  it('блокировка снимается по истечении времени', async () => {
    await register({ login: 'Anna', password: 'secret' })
    logout()
    store.put(ATTEMPTS_KEY, JSON.stringify({ anna: { count: MAX_FAILED_ATTEMPTS, lastFailAt: Date.now(), lockedUntil: Date.now() + LOCK_MS } }))
    expect((await catchError(login({ login: 'Anna', password: 'secret' }))).code).toBe('locked')

    store.put(ATTEMPTS_KEY, JSON.stringify({ anna: { count: MAX_FAILED_ATTEMPTS, lastFailAt: Date.now() - LOCK_MS - 1, lockedUntil: Date.now() - 1 } }))
    const user = await login({ login: 'Anna', password: 'secret' })
    expect(user.login).toBe('Anna')
  })

  it('успешный вход сбрасывает счётчик неудач', async () => {
    await register({ login: 'Anna', password: 'secret' })
    logout()
    await catchError(login({ login: 'Anna', password: 'wrong' }))
    expect(JSON.parse(store.raw(ATTEMPTS_KEY)).anna.count).toBe(1)
    await login({ login: 'Anna', password: 'secret' })
    expect(JSON.parse(store.raw(ATTEMPTS_KEY)).anna).toBeUndefined()
  })

  it('пользователь со старым слабым хешем входит и переводится на PBKDF2', async () => {
    store.put(
      USERS_KEY,
      JSON.stringify({
        schemaVersion: 1,
        users: [{ id: 'old-1', login: 'Old', passwordHash: legacyMockHash('old', 'oldpass'), createdAt: '2026-11-01T00:00:00.000Z' }],
      }),
    )
    const user = await login({ login: 'old', password: 'oldpass' })
    expect(user.id).toBe('old-1')
    const [saved] = JSON.parse(store.raw(USERS_KEY)).users
    expect(saved.hashAlgo).toBe('pbkdf2-sha256')
    expect(saved.salt).toBeTruthy()
    logout()
    expect((await login({ login: 'old', password: 'oldpass' })).id).toBe('old-1')
    expect((await catchError(login({ login: 'old', password: 'nope' }))).code).toBe('credentials')
  })
})
