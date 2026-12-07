import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import AuthScreen from './components/AuthScreen.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import EmptyState from './components/EmptyState.jsx'
import FilmFormModal from './components/FilmFormModal.jsx'
import FilmList from './components/FilmList.jsx'
import { getSessionUser, logout } from './lib/auth.js'
import { createFilmRecord, pluralFilms, sortFilms } from './lib/films.js'
import { addFilm, deleteFilm, listFilms, updateFilm } from './lib/storage.js'
import { cn } from './lib/utils.js'

function Diary({ user, onLogout }) {
  const userId = user.id
  const [films, setFilms] = useState([])
  const [notice, setNotice] = useState(null)
  const [editor, setEditor] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  useEffect(() => {
    try {
      const { films: saved, warning } = listFilms(userId)
      setFilms(sortFilms(saved))
      if (warning) setNotice({ tone: 'warning', text: warning })
    } catch (error) {
      setNotice({ tone: 'error', text: error.message })
    }
  }, [userId])

  function openCreate() {
    setEditor({ mode: 'create', film: null })
  }

  // Ошибка записи пробрасывается в форму: модалка показывает её и не закрывается.
  function handleSave(value) {
    const next = editor?.mode === 'edit' && editor.film
      ? updateFilm(editor.film.id, value, userId)
      : addFilm(createFilmRecord(value), userId)

    setFilms(sortFilms(next))
    setNotice(null)
    setEditor(null)
  }

  function handleDelete() {
    if (!pendingDelete) return

    try {
      const next = deleteFilm(pendingDelete.id, userId)
      setFilms(sortFilms(next))
      setNotice(null)
    } catch (error) {
      setNotice({ tone: 'error', text: error.message })
    } finally {
      setPendingDelete(null)
    }
  }

  const hasFilms = films.length > 0

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-background text-foreground">
        <div className="mx-auto w-full max-w-[760px] px-5 pb-6 pt-8 md:px-8 md:pt-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[32px] font-light leading-[1.15] tracking-[-0.02em] md:text-[40px] md:leading-[1.1]">
                Киножурнал
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {hasFilms ? (
                  <>
                    <span className="tabular-nums text-yellow">{films.length}</span>{' '}
                    {pluralFilms(films.length)} в дневнике
                  </>
                ) : (
                  'Личный дневник просмотренных фильмов'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-muted-foreground">{user.login}</span>
              <Button
                type="button"
                variant="outline"
                className="border-border-strong bg-transparent text-foreground hover:bg-secondary hover:text-foreground"
                onClick={onLogout}
              >
                Выйти
              </Button>
              <Button
                type="button"
                variant={hasFilms ? 'default' : 'outline'}
                className={cn(
                  !hasFilms &&
                    'border-border-strong bg-transparent text-foreground hover:bg-secondary hover:text-foreground',
                )}
                onClick={openCreate}
              >
                Добавить фильм
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-background">
        <main className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-2 md:px-8 md:pt-4">
          {notice && (
            <Alert
              role="status"
              aria-live="polite"
              variant={notice.tone === 'error' ? 'destructive' : 'default'}
              className={cn(
                'mb-5 flex items-start justify-between gap-3',
                notice.tone === 'warning' && 'border-pink bg-pink text-on-color',
                notice.tone === 'error' && 'border-destructive/40 bg-transparent',
              )}
            >
              <AlertDescription>{notice.text}</AlertDescription>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="-mr-1 -mt-1 h-8 w-8 shrink-0 text-current hover:bg-foreground/10 hover:text-current"
                aria-label="Скрыть сообщение"
                onClick={() => setNotice(null)}
              >
                <X />
              </Button>
            </Alert>
          )}

          {hasFilms ? (
            <FilmList
              films={films}
              onEdit={(film) => setEditor({ mode: 'edit', film })}
              onDelete={setPendingDelete}
            />
          ) : (
            <EmptyState onCreate={openCreate} />
          )}
        </main>
      </div>

      {editor && (
        <FilmFormModal
          key={editor.film?.id ?? 'new'}
          mode={editor.mode}
          film={editor.film}
          onSave={handleSave}
          onClose={() => setEditor(null)}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Удалить фильм?"
          description={`«${pendingDelete.title}» (${pendingDelete.year}) исчезнет из дневника. Отменить это будет нельзя.`}
          confirmLabel="Удалить"
          onConfirm={handleDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return getSessionUser()
    } catch {
      return null
    }
  })

  function handleLogout() {
    logout()
    setUser(null)
  }

  if (!user) return <AuthScreen onAuthenticated={setUser} />
  return <Diary key={user.id} user={user} onLogout={handleLogout} />
}
