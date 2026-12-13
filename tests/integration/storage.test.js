import { describe, expect, it } from 'vitest'
import { addFilm, getStorageKey, listFilms } from '../../src/lib/storage.js'

function makeFilm(id, title) {
  return {
    id,
    title,
    year: 2000,
    rating: 5,
    watchedAt: '2000-01-01',
    note: '',
    createdAt: '2020-01-01T00:00:00.000Z',
    updatedAt: '2020-01-01T00:00:00.000Z',
  }
}

function storageKeys() {
  return Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index))
}

describe('storage', () => {
  it('держит дневники двух пользователей отдельно', () => {
    addFilm(makeFilm('a-1', 'Фильм A'), 'user-a')
    addFilm(makeFilm('b-1', 'Фильм B'), 'user-b')

    expect(listFilms('user-a').films.map((film) => film.title)).toEqual(['Фильм A'])
    expect(listFilms('user-b').films.map((film) => film.title)).toEqual(['Фильм B'])
    expect(getStorageKey('user-a')).not.toBe(getStorageKey('user-b'))
  })

  it('уводит битый JSON в карантин и отдаёт предупреждение', () => {
    const key = getStorageKey('user-a')
    localStorage.setItem(key, '{ broken json')

    const result = listFilms('user-a')

    expect(result.films).toEqual([])
    expect(result.warning).toMatch(/повреждены/)
    expect(localStorage.getItem(key)).toBeNull()
    expect(storageKeys().some((item) => item.startsWith(`${key}:corrupt-`))).toBe(true)
  })
})
