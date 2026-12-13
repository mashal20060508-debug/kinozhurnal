import { describe, expect, it } from 'vitest'
import {
  NOTE_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  createFilmRecord,
  formatDate,
  formatRating,
  pluralFilms,
  sortFilms,
  todayISO,
  validateFilmForm,
} from '../../src/lib/films.js'

function validDraft(overrides = {}) {
  return { title: 'Матрица', year: '1999', rating: '9', watchedAt: todayISO(), note: 'Классика', ...overrides }
}

function tomorrowISO() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

describe('validateFilmForm: корректные данные', () => {
  it('принимает правильную запись и приводит типы', () => {
    const { errors, value } = validateFilmForm(validDraft({ title: '  Матрица  ' }))
    expect(errors).toEqual({})
    expect(value.title).toBe('Матрица')
    expect(value.year).toBe(1999)
    expect(value.rating).toBe(9)
  })

  it('заметка необязательна', () => {
    const { errors } = validateFilmForm(validDraft({ note: '' }))
    expect(errors).toEqual({})
  })
})

describe('validateFilmForm: ошибки', () => {
  it('пустое название', () => {
    expect(validateFilmForm(validDraft({ title: '   ' })).errors.title).toBeTruthy()
  })

  it('название длиннее лимита', () => {
    const title = 'а'.repeat(TITLE_MAX_LENGTH + 1)
    expect(validateFilmForm(validDraft({ title })).errors.title).toBeTruthy()
  })

  it('год: пустой, вне диапазона, дробный', () => {
    expect(validateFilmForm(validDraft({ year: '' })).errors.year).toBeTruthy()
    expect(validateFilmForm(validDraft({ year: '1887' })).errors.year).toBeTruthy()
    expect(validateFilmForm(validDraft({ year: '2101' })).errors.year).toBeTruthy()
    expect(validateFilmForm(validDraft({ year: '1999.5' })).errors.year).toBeTruthy()
  })

  it('год на границах допустим', () => {
    expect(validateFilmForm(validDraft({ year: '1888' })).errors.year).toBeUndefined()
    expect(validateFilmForm(validDraft({ year: '2100' })).errors.year).toBeUndefined()
  })

  it('оценка: 0 и 11 недопустимы, 1 и 10 допустимы', () => {
    expect(validateFilmForm(validDraft({ rating: '0' })).errors.rating).toBeTruthy()
    expect(validateFilmForm(validDraft({ rating: '11' })).errors.rating).toBeTruthy()
    expect(validateFilmForm(validDraft({ rating: '1' })).errors.rating).toBeUndefined()
    expect(validateFilmForm(validDraft({ rating: '10' })).errors.rating).toBeUndefined()
  })

  it('дата: неверный формат, несуществующая, будущая', () => {
    expect(validateFilmForm(validDraft({ watchedAt: '' })).errors.watchedAt).toBeTruthy()
    expect(validateFilmForm(validDraft({ watchedAt: '2026-02-30' })).errors.watchedAt).toBe('Такой даты не существует')
    expect(validateFilmForm(validDraft({ watchedAt: tomorrowISO() })).errors.watchedAt).toBe('Дата не может быть в будущем')
  })

  it('заметка: 500 символов можно, 501 нельзя', () => {
    expect(validateFilmForm(validDraft({ note: 'я'.repeat(NOTE_MAX_LENGTH) })).errors.note).toBeUndefined()
    expect(validateFilmForm(validDraft({ note: 'я'.repeat(NOTE_MAX_LENGTH + 1) })).errors.note).toBeTruthy()
  })

  it('несколько ошибок сразу отдаются по своим полям', () => {
    const { errors } = validateFilmForm({ title: '', year: '', rating: '0', watchedAt: '', note: '' })
    expect(Object.keys(errors).sort()).toEqual(['rating', 'title', 'watchedAt', 'year'])
  })
})

describe('форматирование', () => {
  it('русские формы слова «фильм»', () => {
    expect(pluralFilms(1)).toBe('фильм')
    expect(pluralFilms(2)).toBe('фильма')
    expect(pluralFilms(5)).toBe('фильмов')
    expect(pluralFilms(11)).toBe('фильмов')
    expect(pluralFilms(21)).toBe('фильм')
    expect(pluralFilms(22)).toBe('фильма')
    expect(pluralFilms(111)).toBe('фильмов')
  })

  it('дата и оценка', () => {
    expect(formatDate('2026-11-10')).toBe('10.11.2026')
    expect(formatDate('мусор')).toBe('')
    expect(formatRating(9)).toBe('9/10')
    expect(formatRating('abc')).toBe('—')
  })
})

describe('sortFilms', () => {
  it('новые даты просмотра сверху, внутри даты — по времени добавления', () => {
    const films = [
      { id: 'a', watchedAt: '2026-11-01', createdAt: '2026-11-01T10:00:00.000Z' },
      { id: 'b', watchedAt: '2026-11-10', createdAt: '2026-11-10T09:00:00.000Z' },
      { id: 'c', watchedAt: '2026-11-10', createdAt: '2026-11-10T12:00:00.000Z' },
    ]
    expect(sortFilms(films).map((film) => film.id)).toEqual(['c', 'b', 'a'])
  })

  it('не меняет исходный массив', () => {
    const films = [
      { id: 'a', watchedAt: '2026-11-01' },
      { id: 'b', watchedAt: '2026-11-10' },
    ]
    sortFilms(films)
    expect(films.map((film) => film.id)).toEqual(['a', 'b'])
  })
})

describe('createFilmRecord', () => {
  it('добавляет id и метки времени, id уникальны', () => {
    const value = { title: 'Матрица', year: 1999, rating: 9, watchedAt: '2026-11-10', note: '' }
    const first = createFilmRecord(value)
    const second = createFilmRecord(value)
    expect(first.id).toBeTruthy()
    expect(first.id).not.toBe(second.id)
    expect(first.createdAt).toBe(first.updatedAt)
    expect(first.title).toBe('Матрица')
  })
})
