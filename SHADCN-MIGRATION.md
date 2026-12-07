# План перехода на shadcn/ui

Статус: согласовано 2026-11-11, реализуется.
Связанные документы: [PRD.md](PRD.md) — продукт и границы версии, [AGENTS.md](AGENTS.md) — правила проекта.

## 1. Доступность библиотеки в этой среде

| Проверка | Результат |
|---|---|
| Реестр `ui.shadcn.com` | доступен: `r/index.json` → 65 компонентов, HTTP 200; `r/styles/new-york/<name>.json` отдаёт исходники |
| npm-реестр | shadcn 4.23.0, tailwindcss 4.3.5, @tailwindcss/vite 4.3.5 (`peer: vite ^5.2 \|\| ^6 \|\| ^7 \|\| ^8` — наш 8.3.8 подходит), clsx 2.1.1, tailwind-merge 3.7.0, class-variance-authority 0.7.1, lucide-react 1.72.0 (React 19) |
| CLI локально | `shadcn@4.23.0 --version` → `4.23.0` (в hoisted-режиме) |
| `pnpm dlx shadcn` | не работает: pnpm пишет в `%LOCALAPPDATA%\pnpm-cache`, песочница запрещает |
| `shadcn add` | не работает: CLI ставит зависимости через spawn с pipe → EPERM; флага `--no-deps` в 4.23.0 нет |

Вывод: библиотека доступна, но CLI для добавления компонентов в этой песочнице непригоден. Компоненты берутся из реестра напрямую (fetch JSON → запись файлов), зависимости ставятся одной командой pnpm. Файлы реестра — `.tsx` с типами, поэтому выбран вариант: `.tsx` как есть, приложение остаётся на JS/JSX, Vite компилирует без tsconfig.

## 2. Что на что заменяется (компоновка и тексты не меняются)

| Было | Компонент shadcn | Где |
|---|---|---|
| `.button` / `--primary` / `--danger` | `Button` — `default` / `outline` / `destructive`, `size="sm"` | шапка, карточка, форма, диалоги |
| `input` (название, год, оценка, дата) | `Input` + `Label` | форма |
| `textarea` | `Textarea` + счётчик `N/500` | впечатление |
| `.field__error` | `FieldError` | ошибки полей |
| `.field`, `.field__label` | `Field` / `FieldGroup` / `FieldLabel` | обёртка полей |
| `.card` (`li`) | `Card` + `CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter` | карточка фильма (заголовок остаётся `<h2>`) |
| `.card__rating` | `Badge variant="secondary"` | оценка `9/10` |
| самописная модалка (overlay, Esc, клик по фону, фокус) | `Dialog` + `DialogContent` / `DialogHeader` / `DialogTitle` / `DialogFooter` | форма добавления/редактирования |
| `ConfirmDialog` | `AlertDialog` + `AlertDialogAction` / `AlertDialogCancel` | подтверждение удаления |
| `.notice` warning/error | `Alert` + `AlertTitle` / `AlertDescription` + `Button variant="ghost"` для «×» | баннер хранилища |
| `.empty` | `Empty` + `EmptyHeader` / `EmptyTitle` / `EmptyDescription` / `EmptyContent` | пустое состояние |
| `input type=number` для оценки | `ToggleGroup` из 10 кнопок `1…10` | выбор оценки, значение и валидация прежние |
| `input type="date"` | `Input type="date"`, `max={todayISO()}` | дата просмотра |
| контейнер, отступы, шапка, gap списка | те же значения на Tailwind-утилитах | компоновка |

Иконки: только `X` внутри `Dialog` (часть библиотеки). К текстовым кнопкам иконки не добавляются.

Не меняются: все тексты, порядок блоков, сценарий, поля, модель записи, ключ `kinosurnal:v1:user:local:films`, валидация, сортировка, счётчик, пустое состояние.

## 3. Зависимости

Runtime:

- `class-variance-authority` ^0.7.1
- `clsx` ^2.1.1
- `tailwind-merge` ^3.7.0
- `lucide-react` ^1.72.0
- `@radix-ui/react-slot` — Button, Badge
- `@radix-ui/react-label` — Label
- `@radix-ui/react-dialog` — Dialog
- `@radix-ui/react-alert-dialog` — AlertDialog
- `@radix-ui/react-separator` — Field
- `@radix-ui/react-toggle` + `@radix-ui/react-toggle-group` — оценка

Dev:

- `tailwindcss` ^4.3.5
- `@tailwindcss/vite` ^4.3.5
- `tw-animate-css` ^1.4.0 (анимации диалогов в Tailwind v4)

CLI `shadcn` в проект не ставится — в этой среде он нерабочий для `add`.

## 4. Файлы

Новые: `components.json` (`new-york`, `tsx: true`, алиасы), `jsconfig.json` (алиас `@/*`), `src/index.css` (Tailwind, `tw-animate-css`, тёплые CSS-переменные), `src/lib/utils.js` (`cn`), `src/components/ui/`: `button`, `card`, `badge`, `input`, `textarea`, `label`, `field`, `dialog`, `alert-dialog`, `alert`, `empty`, `separator`, `toggle`, `toggle-group` — 14 файлов `.tsx`.

Изменяемые: `vite.config.js` (плагин Tailwind + алиас `@`), `src/main.jsx` (импорт `index.css`), `src/App.jsx`, `FilmList.jsx`, `FilmCard.jsx`, `FilmFormModal.jsx`, `ConfirmDialog.jsx`, `EmptyState.jsx` (только разметка и классы, пропсы и колбэки те же), `package.json`, `AGENTS.md`, `PRD.md` (ссылка и статус).

Удаляемые: `src/styles.css` — заменяется `src/index.css`.

Не трогаются: `src/lib/storage.js`, `auth.js`, `films.js` — данные, валидация и сценарий остаются прежними.

## 5. Порядок работ

1. Снимок текущего `src/` и `styles.css` в `.backup-shadcn/` (git не установлен, откат нужен).
2. Установка зависимостей одной командой pnpm (hoisted уже настроен).
3. `components.json`, `jsconfig.json`, `index.css` с тёплой темой, `utils.js`.
4. Подключение Tailwind-плагина и алиаса, переключение `main.jsx` на `index.css`; проверка сборки на этом шаге.
5. Загрузка 14 компонентов из реестра напрямую в `src/components/ui/` (с транзитивными `separator`, `toggle`).
6. `FilmCard`, `FilmList`, `EmptyState` → Card, Badge, Button, Empty.
7. `FilmFormModal` → Dialog, Field, Label, Input, Textarea, ToggleGroup.
8. `ConfirmDialog` → AlertDialog; `App.jsx` → Alert, Button, Tailwind-разметка.
9. Удаление `styles.css`, обновление `AGENTS.md` и записи «Ход работы» в `PRD.md`.
10. Сборка, проверки, ручной сценарий.

## 6. Риски

- **Tailwind v4 + Vite 8** — peer заявлен, проверка сборкой сразу после подключения.
- **TSX в JS-проекте** — Vite не проверяет типы; осознанно. При необходимости строгой проверки добавим `tsconfig` отдельно.
- **Копирование минуя CLI** — транзитивные зависимости (`button`, `label`, `separator`, `toggle`) прописаны явно; после записи сверяются `import`-ы.
- **Внешний вид** — меняется на вид shadcn-компонентов; палитра, ширина контейнера и порядок блоков сохраняются.
- **Откат** — из `.backup-shadcn/`, данные в localStorage не затрагиваются.

## 7. Проверки после перехода

1. `pnpm run build` → код 0, `dist/index.html` и ассеты на месте.
2. Dev-сервер: `/src/main.jsx`, `/src/App.jsx` → 200; SSR-рендер карточки и пустого состояния без ошибок, все прежние строки на месте.
3. Ручной сценарий: добавление, правка, удаление с подтверждением, Esc и клик по фону, 6 случаев валидации, F5, ключ в DevTools, счётчик, оценка `9/10`.
4. Сверка «ничего не добавили»: нет новых полей, экранов, фильтров и кнопок.
5. Компоновка: ширина 760px, шапка, список, модалка — порядок блоков как раньше.

## 8. Чего в этом плане нет

Новых функций, роутера, авторизации, сервера, публикации, других UI-библиотек, тестов. Модель данных и тексты не меняются.

## 9. Уточнение после применения DESIGN.md

Правило «не переписывать `ui/*.tsx`» уточнено: разрешены минимальные патчи по списку в [AGENTS.md](AGENTS.md) — тени, радиусы, высоты, оверлей, выбранное состояние оценки. Причина: часть стилей задана внутри компонентов реестра и недоступна снаружи. При обновлении компонентов из реестра патчи повторяются; список ведётся в AGENTS.md и сверяется с [DESIGN.md](DESIGN.md).
