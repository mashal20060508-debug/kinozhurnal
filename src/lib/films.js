// Валидация, сортировка и форматирование записей дневника.

export const NOTE_MAX_LENGTH = 500
export const TITLE_MAX_LENGTH = 120
export const YEAR_MIN = 1888
export const YEAR_MAX = 2100
export const RATING_MIN = 1
export const RATING_MAX = 10
export const DEFAULT_RATING = 8

export function todayISO() {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function isRealDate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function formatDate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [year, month, day] = iso.split('-')
  return `${day}.${month}.${year}`
}

export function formatRating(rating) {
  const value = Number(rating)
  return Number.isInteger(value) ? `${value}/10` : '—'
}

// Цвет плашки оценки: 1–4 коралловый, 5–7 жёлтый, 8–10 бирюзовый.
export function ratingTone(rating) {
  const value = Number(rating)
  if (!Number.isFinite(value)) return 'mid'
  if (value <= 4) return 'low'
  if (value <= 7) return 'mid'
  return 'high'
}

// Русские формы: 1 фильм, 2 фильма, 5 фильмов.
export function pluralFilms(count) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return 'фильм'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'фильма'
  return 'фильмов'
}

export function sortFilms(films) {
  return [...films].sort((left, right) => {
    if (left.watchedAt !== right.watchedAt) return left.watchedAt < right.watchedAt ? 1 : -1
    return (left.createdAt ?? '') < (right.createdAt ?? '') ? 1 : -1
  })
}

export function emptyDraft() {
  return {
    title: '',
    year: '',
    rating: String(DEFAULT_RATING),
    watchedAt: todayISO(),
    note: '',
  }
}

export function draftFromFilm(film) {
  return {
    title: film.title ?? '',
    year: film.year ? String(film.year) : '',
    rating: String(film.rating ?? DEFAULT_RATING),
    watchedAt: film.watchedAt ?? todayISO(),
    note: film.note ?? '',
  }
}

export function validateFilmForm(draft) {
  const errors = {}

  const title = (draft.title ?? '').trim()
  if (!title) errors.title = 'Укажите название фильма'
  else if (title.length > TITLE_MAX_LENGTH) errors.title = `Не больше ${TITLE_MAX_LENGTH} символов`

  const yearRaw = String(draft.year ?? '').trim()
  const year = Number(yearRaw)
  if (!yearRaw) errors.year = 'Укажите год'
  else if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) {
    errors.year = `Год от ${YEAR_MIN} до ${YEAR_MAX}`
  }

  const rating = Number(draft.rating)
  if (!Number.isInteger(rating) || rating < RATING_MIN || rating > RATING_MAX) {
    errors.rating = `Оценка от ${RATING_MIN} до ${RATING_MAX}`
  }

  const watchedAt = (draft.watchedAt ?? '').trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(watchedAt)) {
    errors.watchedAt = 'Укажите дату просмотра'
  } else if (!isRealDate(watchedAt)) {
    errors.watchedAt = 'Такой даты не существует'
  } else if (watchedAt > todayISO()) {
    errors.watchedAt = 'Дата не может быть в будущем'
  }

  const note = (draft.note ?? '').trim()
  if (note.length > NOTE_MAX_LENGTH) errors.note = `Не больше ${NOTE_MAX_LENGTH} символов`

  return { errors, value: { title, year, rating, watchedAt, note } }
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `film-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function createFilmRecord(value) {
  const now = new Date().toISOString()
  return { id: makeId(), ...value, createdAt: now, updatedAt: now }
}
