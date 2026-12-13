import { expect, test } from '@playwright/test'

// Smoke-тест основного сценария на опубликованном сайте.
// Запуск: SMOKE_URL=https://<логин>.github.io/kinozhurnal/ npx playwright test
// Секреты не нужны: тест сам создаёт тестовых пользователей с вымышленными данными.
const SITE_URL = process.env.SMOKE_URL
const PASSWORD = 'smoke-pass-1'

test.beforeAll(() => {
  if (!SITE_URL) throw new Error('Не задан SMOKE_URL: адрес опубликованного сайта')
})

async function register(page, login) {
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click()
  await page.getByLabel('Логин').fill(login)
  await page.getByLabel('Пароль').fill(PASSWORD)
  await page.getByRole('button', { name: 'Создать аккаунт' }).click()
}

test('регистрация, добавление фильма, сохранение после перезагрузки, изоляция аккаунтов', async ({ page }) => {
  const stamp = Date.now()
  const first = `smoke-a-${stamp}`
  const second = `smoke-b-${stamp}`
  const filmTitle = `Смоук-фильм ${stamp}`

  // 1. Открыть сайт и зарегистрироваться: пустой дневник.
  await page.goto(SITE_URL)
  await register(page, first)
  await expect(page.getByText('Дневник пока пуст')).toBeVisible()

  // 2. Добавить фильм: карточка появилась.
  await page.getByRole('button', { name: 'Добавить первый фильм' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Название').fill(filmTitle)
  await dialog.getByLabel('Год').fill('1999')
  await dialog.getByRole('button', { name: 'Добавить', exact: true }).click()
  await expect(page.getByRole('heading', { name: new RegExp(filmTitle) })).toBeVisible()

  // 3. Перезагрузка: остались в системе, фильм на месте.
  await page.reload()
  await expect(page.getByRole('heading', { name: new RegExp(filmTitle) })).toBeVisible()

  // 4. Выход и повторный вход: фильм на месте.
  await page.getByRole('button', { name: 'Выйти', exact: true }).click()
  await page.getByLabel('Логин').fill(first)
  await page.getByLabel('Пароль').fill(PASSWORD)
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByRole('heading', { name: new RegExp(filmTitle) })).toBeVisible()

  // 5. Второй аккаунт не видит запись первого.
  await page.getByRole('button', { name: 'Выйти', exact: true }).click()
  await register(page, second)
  await expect(page.getByText('Дневник пока пуст')).toBeVisible()
  await expect(page.getByText(filmTitle)).toHaveCount(0)
})

test('неверный пароль не пускает в дневник', async ({ page }) => {
  await page.goto(SITE_URL)
  await page.getByLabel('Логин').fill('nobody-here')
  await page.getByLabel('Пароль').fill('wrong-pass')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByText('Неверный логин или пароль')).toBeVisible()
})
