# Киножурнал

Личный дневник просмотренных фильмов: название, год, оценка, дата просмотра и короткое впечатление. Данные хранятся в браузере в `localStorage`, у каждого пользователя свой дневник. Сервер и внешняя база не нужны, переменные окружения не требуются (`.env.example` не нужен).

- Сайт: https://mashal20060508-debug.github.io/kinozhurnal/
- Репозиторий: https://github.com/mashal20060508-debug/kinozhurnal

## Как войти (для проверяющего)

Вход — учебная заглушка в браузере. На странице нажмите «Зарегистрироваться», придумайте любой логин (от 3 символов) и пароль (от 4), например `demo` / `demo-pass`. Аккаунты и записи видны только в вашем браузере. Настоящие пароли не вводите.

## Запуск локально

Нужны Node.js 20.19+ или 22.12+ и npm (или pnpm).

```bash
npm install --legacy-peer-deps   # или: pnpm install
npm run dev                      # http://127.0.0.1:5173
```

Сборка и предпросмотр: `npm run build`, `npm run preview`.

## Тесты

```bash
npm test                 # автотесты Vitest (tests/unit, tests/integration)
```

Smoke-тест Playwright проверяет основной сценарий на опубликованном сайте (регистрация, добавление фильма, перезагрузка, выход и вход, второй аккаунт не видит записи первого):

```bash
npx playwright install chromium
# bash
SMOKE_URL=https://mashal20060508-debug.github.io/kinozhurnal/ npm run test:smoke
# PowerShell
$env:SMOKE_URL="https://mashal20060508-debug.github.io/kinozhurnal/"; npm run test:smoke
```

## CI/CD

Workflow `.github/workflows/ci.yml`:

1. **Тесты и сборка** — на каждый push и pull request: `npm test`, проверка зависимостей (`npm audit`, не блокирует), `npm run build`.
2. **Публикация** — на push в `main` сборка выкладывается на GitHub Pages по HTTPS (Settings → Pages → Source: GitHub Actions).
3. **Smoke** — после публикации Playwright проходит основной сценарий на опубликованном адресе.

## Хранение данных и безопасность

- Структура данных, ключи и ограничения — в [ARCHITECTURE.md](ARCHITECTURE.md).
- Аудит безопасности и исправления — в [SECURITY-AUDIT.md](SECURITY-AUDIT.md).

## Документы

- [PRD.md](PRD.md) — сценарий, функции и границы версии.
- [DESIGN.md](DESIGN.md) — визуальная система: цвета, типографика, отступы, запреты.
- [AGENTS.md](AGENTS.md) — правила работы с проектом.
- [docs/](docs/) — референсы стиля.

## Стек

React 19 + Vite 8, Tailwind CSS 4, shadcn/ui на Radix UI, lucide-react; тесты — Vitest и Playwright.
