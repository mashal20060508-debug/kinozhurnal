import { useEffect, useRef, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { LOGIN_MAX, PASSWORD_MAX, login, register, validateCredentials } from '@/lib/auth.js'

const COPY = {
  login: {
    title: 'Вход',
    submit: 'Войти',
    pending: 'Входим…',
    switchText: 'Нет аккаунта?',
    switchAction: 'Зарегистрироваться',
  },
  register: {
    title: 'Регистрация',
    submit: 'Создать аккаунт',
    pending: 'Создаём…',
    switchText: 'Уже есть аккаунт?',
    switchAction: 'Войти',
  },
}

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [draft, setDraft] = useState({ login: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)
  const loginRef = useRef(null)
  const copy = COPY[mode]

  useEffect(() => {
    loginRef.current?.focus()
  }, [mode])

  function updateField(name, value) {
    setDraft((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
  }

  function switchMode() {
    setMode((previous) => (previous === 'login' ? 'register' : 'login'))
    setErrors({})
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    setFormError('')

    const nextErrors = validateCredentials(draft, mode)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setPending(true)
    try {
      const user = mode === 'login' ? await login(draft) : await register(draft)
      onAuthenticated(user)
    } catch (error) {
      setFormError(error?.message ?? 'Не удалось выполнить вход.')
      setPending(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-background text-foreground">
        <div className="mx-auto w-full max-w-[760px] px-5 pb-6 pt-8 md:px-8 md:pt-10">
          <h1 className="text-[32px] font-light leading-[1.15] tracking-[-0.02em] md:text-[40px] md:leading-[1.1]">
            Киножурнал
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">Личный дневник просмотренных фильмов</p>
        </div>
      </header>

      <div className="bg-background">
        <main className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-2 md:px-8 md:pt-4">
          <section className="mx-auto w-full max-w-[400px] rounded-[24px] border border-border bg-card p-6">
            <h2 className="text-xl font-medium">{copy.title}</h2>

            <form className="mt-5 grid gap-4" onSubmit={handleSubmit} noValidate>
              {formError && (
                <Alert role="alert" variant="destructive" className="border-destructive/40 bg-transparent">
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <Field data-invalid={Boolean(errors.login)}>
                <FieldLabel htmlFor="auth-login" className="text-[13px] font-medium">
                  Логин
                </FieldLabel>
                <Input
                  id="auth-login"
                  ref={loginRef}
                  type="text"
                  autoComplete="username"
                  maxLength={LOGIN_MAX}
                  value={draft.login}
                  aria-invalid={Boolean(errors.login)}
                  onChange={(event) => updateField('login', event.target.value)}
                />
                <FieldError>{errors.login}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.password)}>
                <FieldLabel htmlFor="auth-password" className="text-[13px] font-medium">
                  Пароль
                </FieldLabel>
                <Input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  maxLength={PASSWORD_MAX}
                  value={draft.password}
                  aria-invalid={Boolean(errors.password)}
                  onChange={(event) => updateField('password', event.target.value)}
                />
                <FieldError>{errors.password}</FieldError>
              </Field>

              <Button type="submit" disabled={pending}>
                {pending ? copy.pending : copy.submit}
              </Button>
            </form>

            <p className="mt-4 text-sm text-muted-foreground">
              {copy.switchText}{' '}
              <button
                type="button"
                className="font-medium text-primary underline-offset-4 hover:underline"
                onClick={switchMode}
              >
                {copy.switchAction}
              </button>
            </p>

            <p className="mt-4 text-xs text-muted-foreground">
              Демо-вход: данные хранятся только в этом браузере.
            </p>
          </section>
        </main>
      </div>
    </div>
  )
}
