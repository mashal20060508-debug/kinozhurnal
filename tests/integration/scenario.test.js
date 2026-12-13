import { beforeEach, describe, expect, it } from 'vitest'
import { installMemoryStorage } from '../helpers/memoryStorage.js'
import { getSessionUser, login, logout, register } from '../../src/lib/auth.js'
import { createFilmRecord, sortFilms, validateFilmForm } from '../../src/lib/films.js'
import { addFilm, deleteFilm, getStorageKey, listFilms, updateFilm } from '../../src/lib/storage.js'

let store

beforeEach(() => {
  store = installMemoryStorage()
})

function newFilm(title, watchedAt = '2026-11-10') {
  const { errors, value } = validateFilmForm({ title, year: '1999', rating: '9', watchedAt, note: '' })
  expect(errors).toEqual({})
  return createFilmRecord(value)
}

describe('основной сценарий от начала до конца', () => {
  it('регистрация → добавить → «перезагрузка» → выйти → войти → запись на месте → правка → удаление', async () => {
    const user = await register({ login: 'anna', password: 'secret' })
    expect(listFilms(user.id).films).toEqual([])

    addFilm(newFilm('Матрица'), user.id)
    expect(listFilms(getSessionUser().id).films.map((film) => film.title)).toEqual(['Матрица'])

    logout()
    expect(getSessionUser()).toBeNull()
    const again = await login({ login: 'anna', password: 'secret' })
    const [saved] = listFilms(again.id).films
    expect(saved.title).toBe('Матрица')

    updateFilm(saved.id, { rating: 7 }, again.id)
    expect(listFilms(again.id).films[0].rating).toBe(7)

    deleteFilm(saved.id, again.id)
    expect(listFilms(again.id).films).toEqual([])
  })

  it('новые просмотры оказываются первыми в списке', async () => {
    const user = await register({ login: 'anna', password: 'secret' })
    addFilm(newFilm('Старый', '2026-10-01'), user.id)
    addFilm(newFilm('Новый', '2026-11-20'), user.id)
    const titles = sortFilms(listFilms(user.id).films).map((film) => film.title)
    expect(titles).toEqual(['Новый', 'Старый'])
  })
})

describe('изоляция пользователей', () => {
  it('второй аккаунт не видит записи первого', async () => {
    const anna = await register({ login: 'anna', password: 'secret' })
    addFilm(newFilm('Секретный фильм Анны'), anna.id)
    logout()

    const boris = await register({ login: 'boris', password: 'abcd' })
    expect(boris.id).not.toBe(anna.id)
    expect(listFilms(boris.id).films).toEqual([])

    addFilm(newFilm('Фильм Бориса'), boris.id)
    expect(listFilms(anna.id).films.map((film) => film.title)).toEqual(['Секретный фильм Анны'])
    expect(listFilms(boris.id).films.map((film) => film.title)).toEqual(['Фильм Бориса'])
  })

  it('у каждого пользователя свой ключ в хранилище', async () => {
    const anna = await register({ login: 'anna', password: 'secret' })
    const boris = await register({ login: 'boris', password: 'abcd' })
    addFilm(newFilm('А'), anna.id)
    addFilm(newFilm('Б'), boris.id)
    expect(store.keys()).toContain(getStorageKey(anna.id))
    expect(store.keys()).toContain(getStorageKey(boris.id))
    expect(getStorageKey(anna.id)).not.toBe(getStorageKey(boris.id))
  })
})

describe('миграция записей из версии без входа', () => {
  it('старые записи (ключ local) достаются первому пользователю, второму — нет', async () => {
    addFilm(newFilm('Старая запись'), 'local')

    const first = await register({ login: 'anna', password: 'secret' })
    expect(listFilms(first.id).films.map((film) => film.title)).toEqual(['Старая запись'])
    expect(listFilms('local').films).toEqual([])

    logout()
    const second = await register({ login: 'boris', password: 'abcd' })
    expect(listFilms(second.id).films).toEqual([])
  })
})
