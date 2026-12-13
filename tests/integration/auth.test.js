import { describe, expect, it, vi } from 'vitest'
import { getSessionUser, login, logout, register } from '../../src/lib/auth.js'

const USERS_KEY = 'kinosurnal:v1:users'

// Имитация задержки ответа ~450 мс: прокручиваем таймеры, чтобы тесты были быстрыми.
async function settle(factory) {
  vi.useFakeTimers()
  try {
    const outcome = factory().then(
      (value) => ({ ok: true, value }),
      (error) => ({ ok: false, error }),
    )
    await vi.advanceTimersByTimeAsync(1000)
    return await outcome
  } finally {
    vi.useRealTimers()
  }
}

describe('mock-авторизация', () => {
  it('не пускает с неверным паролем и не даёт занять логин', async () => {
    const created = await settle(() => register({ login: 'anna', password: 'secret' }))
    expect(created.ok).toBe(true)
    logout()

    const wrongPassword = await settle(() => login({ login: 'anna', password: 'wrong' }))
    expect(wrongPassword.ok).toBe(false)
    expect(wrongPassword.error.message).toBe('Неверный логин или пароль')
    expect(getSessionUser()).toBeNull()

    const duplicate = await settle(() => register({ login: 'anna', password: 'another' }))
    expect(duplicate.ok).toBe(false)
    expect(duplicate.error.message).toBe('Такой логин уже занят')

    const users = JSON.parse(localStorage.getItem(USERS_KEY))
    expect(users.users).toHaveLength(1)
  })

  it('сохраняет сессию, переживает выход и повторный вход', async () => {
    const created = await settle(() => register({ login: 'anna', password: 'secret' }))
    expect(created.ok).toBe(true)

    // Сессия читается заново — как после перезагрузки страницы.
    expect(getSessionUser()).toEqual({ id: created.value.id, login: 'anna' })

    logout()
    expect(getSessionUser()).toBeNull()

    const again = await settle(() => login({ login: 'anna', password: 'secret' }))
    expect(again.ok).toBe(true)
    expect(getSessionUser()).toEqual({ id: created.value.id, login: 'anna' })
  })
})
