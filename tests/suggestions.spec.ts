import { test, expect } from '@playwright/test'

const game = {
  appId: 367520,
  name: 'Hollow Knight',
  image: '/images/babbdi.jpg',
  genres: ['Экшены', 'Приключенческие игры', 'Инди'],
  developers: ['Team Cherry'],
  publishers: ['Team Cherry'],
  releaseDate: '24 фев. 2017 г.',
  steamUrl: 'https://store.steampowered.com/app/367520/',
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/steam/search?*', route => route.fulfill({ json: { items: [{ appId: game.appId, name: game.name, image: game.image }] } }))
  await page.route(`**/api/steam/apps/${game.appId}`, route => route.fulfill({ json: { game } }))
})

test('Suggestions: Steam dropdown, keyboard selection and confirmed submission', async ({ page }) => {
  await page.route('**/api/suggestions', async route => {
    expect(route.request().postDataJSON()).toEqual({ appId: game.appId, website: '' })
    await route.fulfill({ status: 201, json: { alreadySuggested: false } })
  })
  await page.goto('/')
  const window = page.getByRole('region', { name: 'Предложить игру', exact: true })
  const submit = window.getByRole('button', { name: 'Предложить игру', exact: true })
  await expect(submit).toBeDisabled()
  const search = page.getByRole('combobox', { name: 'Игра в Steam' })
  await search.fill('Hollow')
  await expect(page.getByRole('option', { name: game.name })).toBeVisible()
  await search.press('ArrowDown')
  await search.press('Enter')
  await expect(window.getByRole('heading', { name: game.name })).toBeVisible()
  await expect(window).toContainText('Team Cherry')
  await expect(window).toContainText('Приключенческие игры')
  await expect(window.getByRole('link', { name: 'Страница в Steam' })).toHaveAttribute('href', game.steamUrl)
  await submit.click()
  await expect(window.getByRole('status')).toHaveText('Спасибо! Предложение сохранено.')
})

test('Suggestions: failed submission does not show success and can be retried', async ({ page }) => {
  await page.route('**/api/suggestions', route => route.fulfill({ status: 503, json: { error: 'Приём предложений временно недоступен.' } }))
  await page.goto('/')
  await page.getByRole('combobox', { name: 'Игра в Steam' }).fill('Hollow')
  await page.getByRole('option', { name: game.name }).click()
  const submit = page.locator('.suggestion-submit')
  await expect(submit).toBeEnabled()
  await submit.click()
  await expect(page.getByRole('alert')).toHaveText('Приём предложений временно недоступен.')
  await expect(page.locator('.suggestion-success')).toHaveCount(0)
  await expect(submit).toBeEnabled()
})

test('Suggestions: existing translations open from the archive instead of submitting', async ({ page }) => {
  const existing = { ...game, appId: 2240530, name: 'BABBDI' }
  await page.route('**/api/steam/search?*', route => route.fulfill({ json: { items: [existing] } }))
  await page.route('**/api/steam/apps/2240530', route => route.fulfill({ json: { game: existing } }))
  await page.goto('/')
  await page.getByRole('combobox', { name: 'Игра в Steam' }).fill('Babbdi')
  await page.getByRole('option', { name: 'BABBDI' }).click()
  await expect(page.locator('.suggestion-message')).toContainText('Мой перевод этой игры уже есть')
  await expect(page.locator('.suggestion-submit')).toBeDisabled()
  await page.getByRole('button', { name: 'Открыть в архиве' }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'BABBDI', exact: true })).toBeVisible()
})

test('Suggestions: selected game fits on mobile without overlapping the archive', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('combobox', { name: 'Игра в Steam' }).fill('Hollow')
  await page.getByRole('option', { name: game.name }).click()
  await expect(page.locator('.suggestion-game')).toBeVisible()
  const form = await page.locator('.suggestion-window').boundingBox()
  const archive = await page.locator('.explorer-window').boundingBox()
  expect(form && archive && form.y + form.height < archive.y).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'artifacts/suggestions-mobile.png', fullPage: true })
})
