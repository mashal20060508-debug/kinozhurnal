import { beforeEach, describe, expect, it } from 'vitest'
import { blockStorage, installMemoryStorage, makeQuotaFull } from '../helpers/memoryStorage.js'
import { createFilmRecord } from '../../src/lib/films.js'
import { StorageError, addFilm, deleteFilm, getStorageKey, listFilms, updateFilm } from '../../src/lib/storage.js'

const USER = 'user-1'

function film(title = 'Матрица', extra = {}) {
  return createFilmRecord({ title, year: 1999, rating: 9, watchedAt: '2026-11-10', note: '', ...extra })
}

function catchError(fn) {
  try {
    fn()
  } catch (error) {
    return error
  }
  return null
}

let store

beforeEach(() => {
  store = installMemoryStorage()
})

describe('ключи', () => {
  it('ключ дневника содержит id пользователя', () => {
    expect(getStorageKey('abc')).toBe('kinosurnal:v1:user:abc:films')
  })
})

describe('добавление, правка, удаление', () => {
  it('пустой дневник нового пользователя', () => {
    expect(listFilms(USER)).toEqual({ films: [], warning: null })
  })

  it('добавленная запись остаётся после повторного чтения («перезагрузка»)', () => {
    const matrix = film()
    addFilm(matrix, USER)
    const { films } = listFilms(USER)
    expect(films).toHaveLength(1)
    expect(films[0].title).toBe('Матрица')
  })

  it('данные в хранилище лежат в формате schemaVersion + films', () => {
    addFilm(film(), USER)
    const saved = JSON.parse(store.raw(getStorageKey(USER)))
    expect(saved.schemaVersion).toBe(1)
    expect(Array.isArray(saved.films)).toBe(true)
  })

  it('правка меняет поля, id остаётся, updatedAt обновляется', () => {
    const matrix = { ...film(), createdAt: '2020-01-01T00:00:00.000Z', updatedAt: '2020-01-01T00:00:00.000Z' }
    addFilm(matrix, USER)
    updateFilm(matrix.id, { rating: 7, id: 'попытка-подмены' }, USER)
    const [saved] = listFilms(USER).films
    expect(saved.rating).toBe(7)
    expect(saved.id).toBe(matrix.id)
    expect(saved.updatedAt).not.toBe('2020-01-01T00:00:00.000Z')
    expect(saved.createdAt).toBe('2020-01-01T00:00:00.000Z')
  })

  it('удаление убирает только выбранную запись; удаление последней даёт пустой список', () => {
    const first = film('Первый')
    const second = film('Второй')
    addFilm(first, USER)
    addFilm(second, USER)
    deleteFilm(first.id, USER)
    expect(listFilms(USER).films.map((item) => item.title)).toEqual(['Второй'])
    deleteFilm(second.id, USER)
    expect(listFilms(USER).films).toEqual([])
  })
})

describe('ошибки и повреждённые данные', () => {
  it('битый JSON не роняет приложение: пустой список, предупреждение, копия в карантине', () => {
    store.put(getStorageKey(USER), '{это не json')
    const result = listFilms(USER)
    expect(result.films).toEqual([])
    expect(result.warning).toBeTruthy()
    expect(store.raw(getStorageKey(USER))).toBeUndefined()
    expect(store.keys().some((key) => key.includes(':corrupt-'))).toBe(true)
  })

  it('неизвестная версия схемы: предупреждение, данные сохранены в карантине', () => {
    store.put(getStorageKey(USER), JSON.stringify({ schemaVersion: 99, films: [] }))
    const result = listFilms(USER)
    expect(result.films).toEqual([])
    expect(result.warning).toBeTruthy()
    expect(store.keys().some((key) => key.includes(':corrupt-'))).toBe(true)
  })

  it('записи без id или названия отбрасываются', () => {
    store.put(
      getStorageKey(USER),
      JSON.stringify({ schemaVersion: 1, films: [{ id: 'x', title: 'Ок' }, { id: 'y' }, null, 5] }),
    )
    expect(listFilms(USER).films.map((item) => item.id)).toEqual(['x'])
  })

  it('переполнение хранилища: понятная ошибка, старые данные целы', () => {
    addFilm(film('Старый'), USER)
    makeQuotaFull(store)
    const error = catchError(() => addFilm(film('Новый'), USER))
    expect(error).toBeInstanceOf(StorageError)
    expect(error.code).toBe('quota')
    expect(listFilms(USER).films.map((item) => item.title)).toEqual(['Старый'])
  })

  it('браузер запретил localStorage: StorageError unavailable', () => {
    blockStorage()
    const error = catchError(() => listFilms(USER))
    expect(error).toBeInstanceOf(StorageError)
    expect(error.code).toBe('unavailable')
  })
})
