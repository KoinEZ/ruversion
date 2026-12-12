import { test, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

for (const size of [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'tablet', width: 768, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'narrow-mobile', width: 360, height: 800 },
]) {
  test(`Blueprint / ${size.name}: layout, search, details and empty state`, async ({ page }) => {
    await page.setViewportSize(size)
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('requestfailed', request => errors.push(`${request.url()}: ${request.failure()?.errorText}`))
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`) })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.desktop-blueprint')).toBeVisible()
    await expect(page.locator('.desktop-wallpaper')).toHaveCSS('background-color', 'rgb(38, 61, 86)')
    await expect(page.getByRole('link', { name: '✳ ПереводыОС 671' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Какую игру')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(page.getByRole('navigation', { name: 'Выбор версии сайта' })).toHaveCount(0)
    await mkdir('artifacts', { recursive: true })
    await page.screenshot({ path: `artifacts/blueprint-only-${size.name}.png`, fullPage: true })

    const search = page.getByRole('searchbox', { name: 'Поиск игры' })
    await search.fill('babbdi')
    await expect(page.locator('.desktop-game')).toHaveCount(1)
    await page.locator('.desktop-game').click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'BABBDI', exact: true })).toBeVisible()
    await expect(dialog.getByRole('link', { name: /Скачать русификатор/ })).toHaveAttribute('href', /raw\.githubusercontent\.com\/KoinEZ\/babbdi\//)
    await expect(dialog.getByRole('heading', { name: 'Установка' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()

    await search.fill('этой игры пока нет')
    await expect(page.getByText('Пока ничего не нашлось')).toBeVisible()
    await page.getByRole('button', { name: 'Сбросить фильтры', exact: true }).last().click()
    await expect(search).toHaveValue('')
    await expect(page.locator('.desktop-game')).toHaveCount(25)
    expect(errors).toEqual([])
  })
}

test('Blueprint: project statuses and original downloads', async ({ page }) => {
  await page.goto('/')
  const status = page.getByRole('combobox', { name: 'Статус перевода' })
  await status.selectOption('beta')
  await expect(page.locator('.desktop-game')).toHaveCount(1)
  await expect(page.locator('.desktop-game')).toContainText('Fireside Feelings')

  await status.selectOption('partial')
  await expect(page.locator('.desktop-game')).toHaveCount(1)
  await expect(page.locator('.desktop-game')).toContainText('Seen')
  await page.locator('.desktop-game').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Перевод не завершён')
  await page.keyboard.press('Escape')

  await status.selectOption('archive')
  await expect(page.locator('.desktop-game')).toHaveCount(1)
  await page.locator('.desktop-game').click()
  await expect(dialog).toContainText('На GitHub доступна бета v0.15')
  await expect(dialog.getByRole('link', { name: /Скачать русификатор/ })).toHaveAttribute('href', /raw\.githubusercontent\.com\/KoinEZ\/psycho-sleuth\/.+\/PsychoSleuth_RU_v0\.15\.zip/)
})

test('Blueprint is the only layout, including at old theme addresses and after reload', async ({ page }) => {
  const oldThemes = [
    'paper', 'signal', 'arcade', 'desktop', 'phosphor', 'obscura', 'nexus', 'midnight',
    'desktop-lagoon', 'desktop-sakura', 'desktop-dune', 'desktop-orbit',
    'desktop-bureau', 'desktop-foundry', 'desktop-blueprint', 'desktop-raster',
  ]
  for (const theme of oldThemes) {
    await page.goto(`/#/${theme}`)
    await expect(page.locator('.desktop-blueprint')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Какую игру')
    await expect(page.getByRole('navigation', { name: 'Выбор версии сайта' })).toHaveCount(0)
    await expect(page.locator('a[href^="#/"]')).toHaveCount(0)
  }
  await page.reload()
  await expect(page.locator('.desktop-blueprint')).toBeVisible()
  await expect(page).toHaveTitle('RuVersion - Русификаторы для игр (KoinEZ)')
  await page.getByRole('link', { name: '✳ ПереводыОС 671' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('Blueprint: persisted dark theme and Steam translation requests', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')

  const theme = page.getByRole('switch', { name: 'Тёмная тема' })
  await expect(theme).toHaveAttribute('aria-checked', 'false')
  await theme.click()
  await expect(theme).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('.desktop-wallpaper')).toHaveCSS('background-color', 'rgb(17, 28, 42)')
  await expect(page.locator('.explorer-files')).toHaveCSS('background-color', 'rgb(27, 39, 52)')

  const requests = page.getByRole('region', { name: 'Запросы на перевод' })
  const games = [
    ['Siralim', 362090, 'siralim-icon.jpg'],
    ['Card City Nights', 271820, 'card-city-nights-icon.jpg'],
    ['Erannorth Reborn', 1055990, 'erannorth-reborn-icon.jpg'],
  ] as const
  await expect(requests.locator('li')).toHaveCount(3)
  for (const [title, appId, image] of games) {
    const link = requests.getByRole('link', { name: `${title} — открыть в Steam` })
    await expect(link).toHaveAttribute('href', `https://store.steampowered.com/app/${appId}/`)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link.locator('img')).toHaveAttribute('src', `/images/${image}`)
    await expect(link.locator('img')).toHaveJSProperty('naturalWidth', 32)
    await expect(link.locator('img')).toHaveCSS('width', '48px')
  }

  await page.reload()
  await expect(page.getByRole('switch', { name: 'Тёмная тема' })).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('html')).toHaveJSProperty('dataset.theme', 'dark')
  await page.getByRole('switch', { name: 'Тёмная тема' }).click()
  await expect(page.locator('.desktop-wallpaper')).toHaveCSS('background-color', 'rgb(38, 61, 86)')
})

test('Blueprint: all catalogue artwork and download destinations are present', async ({ page }) => {
  await page.goto('/')
  const broken = await page.locator('img').evaluateAll(async images => {
    await Promise.all(images.map(image => {
      image.loading = 'eager'
      return image.decode().catch(() => {})
    }))
    return images.filter(image => !image.naturalWidth).map(image => image.src)
  })
  expect(broken).toEqual([])
  await expect(page.locator('.desktop-game')).toHaveCount(25)
  for (const title of ['Alice Nation', 'The Letter']) {
    await page.getByRole('searchbox').fill(title)
    await page.locator('.desktop-game').click()
    await expect(page.getByRole('dialog').locator('.download-link')).toHaveCount(2)
    await page.keyboard.press('Escape')
  }
})

test('Blueprint: new Boosty translations link to release files and show installation requirements', async ({ page }) => {
  await page.goto('/')
  const games = [
    ['.Forty-Five', 'forty-five', 'Forty-Five_RU.zip', 'rc241127'],
    ['Spellbound & Shelved', 'spellbound-and-shelved', 'SpellboundShelved_RU.zip', 'подпапку windows'],
    ['The Secret of Tremendous Corporation', 'the-secret-of-tremendous-corporation', 'TSoTC_RU.zip', 'отдельные слоты сохранений'],
    ['Silence of the Sleep', 'silence-of-the-sleep', 'Silence_of_the_Sleep_RU.zip', 'Build ID 417364'],
    ['Deified', 'deified', 'Deified_RU.zip', 'Build 26053212'],
    ['Diaries of a Spaceport Janitor', 'diaries-of-a-spaceport-janitor', 'Diaries_of_a_Spaceport_Janitor_RU.zip', 'Diaries_7.6_win_Data'],
  ]
  for (const [title, slug, filename, requirement] of games) {
    await page.getByRole('searchbox', { name: 'Поиск игры' }).fill(title)
    await expect(page.locator('.desktop-game')).toHaveCount(1)
    await page.locator('.desktop-game').click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('link', { name: /Скачать русификатор/ })).toHaveAttribute('href', `https://github.com/KoinEZ/${slug}/releases/download/translation/${filename}`)
    await expect(dialog).toContainText(requirement)
    await page.keyboard.press('Escape')
  }
})

test('Blueprint windows: view modes, drag, maximize, minimize and restore', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Вид списком', exact: true }).click()
  await expect(page.locator('.explorer-files')).toHaveClass(/list-view/)
  await page.getByRole('button', { name: 'Вид сеткой', exact: true }).click()
  await expect(page.locator('.explorer-files')).not.toHaveClass(/list-view/)
  const titlebar = page.locator('.explorer-window .retro-titlebar')
  const box = (await titlebar.boundingBox())!
  await page.mouse.move(box.x + 170, box.y + 12)
  await page.mouse.down()
  await page.mouse.move(box.x + 145, box.y + 42, { steps: 6 })
  await page.mouse.up()
  expect(await page.locator('.explorer-window').evaluate(element => element.style.transform)).not.toBe('translate(0px, 0px)')
  await page.getByRole('button', { name: 'Развернуть архив', exact: true }).click()
  await expect(page.locator('.explorer-window')).toHaveClass(/maximized/)
  await page.getByRole('button', { name: 'Восстановить размер', exact: true }).click()
  await expect(page.locator('.explorer-window')).not.toHaveClass(/maximized/)
  await page.getByRole('button', { name: 'Свернуть архив', exact: true }).click()
  await expect(page.locator('.explorer-window')).toHaveCount(0)
  await page.locator('.desktop-shortcuts').getByRole('button', { name: 'Мои переводы', exact: true }).click()
  await expect(page.locator('.explorer-window')).toBeVisible()
  await page.getByRole('button', { name: 'Пуск', exact: true }).click()
  await expect(page.locator('.desktop-start-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.desktop-start-menu')).toHaveCount(0)
})

test('Blueprint: help, about and suggestions remain available', async ({ page }) => {
  await page.goto('/')
  await page.locator('.desktop-menubar').getByRole('button', { name: 'Справка', exact: true }).click()
  const help = page.getByRole('dialog', { name: 'Справка', exact: true })
  await expect(help.locator('.eyebrow')).toHaveText('СПРАВКА')
  await expect(help.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(help.getByRole('heading', { level: 3 })).toHaveText(['Выбери игру', 'Скачайте удобным способом', 'Установите согласно инструкции'])
  await expect(help.getByRole('link', { name: 'форума ZoG' })).toHaveAttribute('href', 'https://forum.zoneofgames.ru/forum/22-rusifikatory/')
  await expect(help.locator('.detail-note')).toContainText('Обновления игры в Steam могут откатывать русификатор')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'О системе', exact: true }).click()
  const about = page.getByRole('dialog', { name: 'О проекте', exact: true })
  await expect(about).toContainText('Привет, я KoinEZ.')
  await expect(about).toContainText('но вот такой уж я, сорян.')
  await expect(about).toContainText('Сайт, по сути, создан как предложка для переводов')
  await expect(about.getByRole('heading')).toHaveCount(0)
  await expect(about.getByRole('link')).toHaveCount(3)
  await expect(about.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/KoinEZ')
  await expect(about.getByRole('link', { name: 'Steam', exact: true })).toHaveAttribute('href', 'https://steamcommunity.com/id/k-o-i-n/')
  await expect(about.getByRole('link', { name: 'Boosty', exact: true })).toHaveAttribute('href', 'https://boosty.to/koinez')
  await page.keyboard.press('Escape')
  await page.locator('.suggestion-window').getByRole('heading').click()
  await page.getByRole('button', { name: 'Закрыть предложения', exact: true }).click()
  await expect(page.locator('.suggestion-window')).toHaveCount(0)
  await page.getByRole('button', { name: 'Пуск', exact: true }).click()
  await page.locator('.desktop-start-menu').getByRole('button', { name: 'Предложить игру', exact: true }).click()
  await expect(page.locator('.suggestion-window')).toBeVisible()
})
