import { useEffect, useRef, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  NOTE_MAX_LENGTH,
  RATING_MAX,
  RATING_MIN,
  TITLE_MAX_LENGTH,
  YEAR_MAX,
  YEAR_MIN,
  draftFromFilm,
  emptyDraft,
  ratingTone,
  todayISO,
  validateFilmForm,
} from '@/lib/films.js'

const RATING_VALUES = Array.from(
  { length: RATING_MAX - RATING_MIN + 1 },
  (_, index) => RATING_MIN + index,
)

const RATING_SELECTED = {
  low: 'data-[state=on]:bg-coral data-[state=on]:text-on-coral',
  mid: 'data-[state=on]:bg-yellow data-[state=on]:text-on-color',
  high: 'data-[state=on]:bg-teal data-[state=on]:text-on-color',
}

export default function FilmFormModal({ mode, film, onSave, onClose }) {
  const isEdit = mode === 'edit' && Boolean(film)
  const [draft, setDraft] = useState(() => (isEdit ? draftFromFilm(film) : emptyDraft()))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const titleRef = useRef(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  function updateField(name, value) {
    setDraft((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const { errors: nextErrors, value } = validateFilmForm(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      onSave(value)
    } catch (error) {
      setFormError(error?.message ?? 'Не удалось сохранить изменения.')
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium">
            {isEdit ? 'Изменить фильм' : 'Новый фильм'}
          </DialogTitle>
        </DialogHeader>

        <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
          {formError && (
            <Alert variant="destructive" className="border-destructive/40 bg-transparent">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <Field data-invalid={Boolean(errors.title)}>
            <FieldLabel htmlFor="film-title" className="text-[13px] font-medium">
              Название
            </FieldLabel>
            <Input
              id="film-title"
              ref={titleRef}
              type="text"
              value={draft.title}
              maxLength={TITLE_MAX_LENGTH}
              placeholder="Например, Матрица"
              aria-invalid={Boolean(errors.title)}
              onChange={(event) => updateField('title', event.target.value)}
            />
            <FieldError>{errors.title}</FieldError>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field data-invalid={Boolean(errors.year)}>
              <FieldLabel htmlFor="film-year" className="text-[13px] font-medium">
                Год
              </FieldLabel>
              <Input
                id="film-year"
                type="number"
                value={draft.year}
                min={YEAR_MIN}
                max={YEAR_MAX}
                inputMode="numeric"
                placeholder="1999"
                aria-invalid={Boolean(errors.year)}
                onChange={(event) => updateField('year', event.target.value)}
              />
              <FieldError>{errors.year}</FieldError>
            </Field>

            <Field data-invalid={Boolean(errors.rating)}>
              <FieldLabel id="film-rating-label" className="text-[13px] font-medium">
                Оценка (1–10)
              </FieldLabel>
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                aria-labelledby="film-rating-label"
                aria-invalid={Boolean(errors.rating)}
                className="flex-wrap justify-start gap-1"
                value={String(draft.rating)}
                onValueChange={(value) => {
                  if (value) updateField('rating', value)
                }}
              >
                {RATING_VALUES.map((value) => (
                  <ToggleGroupItem
                    key={value}
                    value={String(value)}
                    aria-label={`Оценка ${value}`}
                    className={`h-8 w-8 min-w-8 rounded-xl text-[13px] tabular-nums ${RATING_SELECTED[ratingTone(value)]}`}
                  >
                    {value}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FieldError>{errors.rating}</FieldError>
            </Field>
          </div>

          <Field data-invalid={Boolean(errors.watchedAt)}>
            <FieldLabel htmlFor="film-watched-at" className="text-[13px] font-medium">
              Дата просмотра
            </FieldLabel>
            <Input
              id="film-watched-at"
              type="date"
              value={draft.watchedAt}
              max={todayISO()}
              aria-invalid={Boolean(errors.watchedAt)}
              onChange={(event) => updateField('watchedAt', event.target.value)}
            />
            <FieldError>{errors.watchedAt}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors.note)}>
            <FieldLabel htmlFor="film-note" className="text-[13px] font-medium">
              Впечатление <span className="font-normal text-muted-foreground">необязательно</span>
            </FieldLabel>
            <Textarea
              id="film-note"
              rows={4}
              value={draft.note}
              maxLength={NOTE_MAX_LENGTH}
              placeholder="Что запомнилось?"
              aria-invalid={Boolean(errors.note)}
              onChange={(event) => updateField('note', event.target.value)}
            />
            <div className="flex items-start justify-between gap-3">
              <FieldError>{errors.note}</FieldError>
              <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                {draft.note.length}/{NOTE_MAX_LENGTH}
              </span>
            </div>
          </Field>

          <DialogFooter className="gap-2 sm:space-x-0">
            <Button type="button" variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit">{isEdit ? 'Сохранить' : 'Добавить'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
