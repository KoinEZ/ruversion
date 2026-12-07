import { test, expect, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const originalThemes = ['paper', 'signal', 'arcade', 'desktop'] as const
const darkThemes = ['phosphor', 'obscura', 'nexus', 'midnight'] as const
const themes = [...originalThemes, ...darkThemes]
type Theme = typeof themes[number]
const selectors = { paper: '.paper-game', signal: '.signal-game', arcade: '.arcade-game', desktop: '.desktop-game', phosphor: '.os-game', obscura: '.os-game', nexus: '.os-game', midnight: '.os-game' }
const pageSelector = (theme: Theme) => `.theme-${theme} #main-content > div`

async function selectStatus(page: Page, theme: Theme, status: 'partial' | 'archive') {
  if (theme === 'midnight') await page.locator('.midnight-finder-sidebar').getByRole('button', { name: status === 'partial' ? /Не завершён/ : /Архив/ }).click()
  else if (theme === 'desktop' || darkThemes.includes(theme as typeof darkThemes[number])) await page.getByRole('combobox', { name: 'Статус перевода' }).selectOption(status)
  else await page.getByRole('button', { name: status === 'partial' ? 'Не завершён 1' : 'Архив 1', exact: true }).click()
}

for (const theme of themes) {
  for (const size of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    test(`${theme} / ${size.name}: layout, search, details and empty state`, async ({ page }) => {
      await page.setViewportSize(size)
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(`/#/${theme}`)
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator(pageSelector(theme))).toBeVisible()
      await expect(page.locator('h1')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await mkdir('artifacts', { recursive: true })
      await page.screenshot({ path: `artifacts/${theme}-${size.name}.png` })

      const search = page.getByRole('searchbox', { name: 'Поиск игры' })
      await search.fill('babbdi')
      await expect(page.locator(selectors[theme])).toHaveCount(1)
      await page.locator(selectors[theme]).click()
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
      expect(errors).toEqual([])
    })
  }

  test(`${theme}: project statuses and original downloads`, async ({ page }) => {
    await page.goto(`/#/${theme}`)
    await selectStatus(page, theme, 'partial')
    await expect(page.locator(selectors[theme])).toHaveCount(1)
    await expect(page.locator(selectors[theme])).toContainText('Seen')
    await page.locator(selectors[theme]).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Перевод не завершён')
    await page.keyboard.press('Escape')

    await selectStatus(page, theme, 'archive')
    await expect(page.locator(selectors[theme])).toHaveCount(1)
    await page.locator(selectors[theme]).click()
    await expect(dialog).toContainText('Файлов для скачивания')
    await expect(dialog.getByRole('link', { name: /Открыть репозиторий/ })).toHaveAttribute('href', 'https://github.com/KoinEZ/psycho-sleuth')
    await expect(dialog.getByRole('link', { name: /Скачать русификатор/ })).toHaveCount(0)
  })
}

test('Bureau opens by default; version switcher opens all layouts and survives reload', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.desktop-bureau')).toBeVisible()
  await page.reload()
  await expect(page.locator('.desktop-bureau')).toBeVisible()
  await page.getByRole('link', { name: 'Четыре тёмных рабочих стола', exact: true }).click()
  await expect(page.locator('.phosphor-desktop-page')).toBeVisible()
  for (const theme of darkThemes) {
    await page.locator(`.version-switcher a[href="#/${theme}"]`).click()
    await expect(page.locator(pageSelector(theme))).toBeVisible()
    await page.reload()
    await expect(page.locator(pageSelector(theme))).toBeVisible()
  }
  await page.getByRole('link', { name: 'Предыдущие версии сайта', exact: true }).click()
  for (const theme of originalThemes) {
    await page.locator(`.version-switcher a[href="#/${theme}"]`).click()
    await expect(page.locator(pageSelector(theme))).toBeVisible()
    await page.reload()
    await expect(page.locator(pageSelector(theme))).toBeVisible()
  }
  await page.getByRole('link', { name: 'Четыре тёмных рабочих стола', exact: true }).click()
  await expect(page.locator('.phosphor-desktop-page')).toBeVisible()
})

test('all catalogue artwork and download destinations are present', async ({ page }) => {
  await page.goto('/#/signal')
  const broken = await page.locator('img').evaluateAll(async images => {
    await Promise.all(images.map(image => {
      image.loading = 'eager'
      return image.decode().catch(() => {})
    }))
    return images.filter(image => !image.naturalWidth).map(image => image.src)
  })
  expect(broken).toEqual([])
  await expect(page.locator('.signal-game')).toHaveCount(19)
  for (const title of ['Alice Nation', 'The Letter']) {
    await page.getByRole('searchbox').fill(title)
    await page.locator('.signal-game').click()
    await expect(page.getByRole('dialog').locator('.download-link')).toHaveCount(2)
    await page.keyboard.press('Escape')
  }
})

test('desktop windows: view modes, drag, maximize, minimize and restore', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/#/desktop')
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
  expect(await page.locator('.explorer-window').evaluate(e => e.style.transform)).not.toBe('translate(0px, 0px)')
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

for (const theme of darkThemes) {
  test(`${theme}: window controls, keyboard search and system menu`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`/#/${theme}`)
    const catalog = page.locator('.os-catalog-window')
    await page.getByRole('button', { name: 'Вид списком', exact: true }).click()
    await expect(page.locator('.os-files')).toHaveClass(/os-view-list/)
    await page.getByRole('button', { name: 'Вид сеткой', exact: true }).click()
    await expect(page.locator('.os-files')).toHaveClass(/os-view-grid/)

    const titlebar = catalog.locator('.os-window-title')
    const box = (await titlebar.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 - 30, box.y + box.height / 2 + 35, { steps: 6 })
    await page.mouse.up()
    expect(await catalog.evaluate(element => element.style.transform)).not.toBe('translate(0px, 0px)')

    await page.locator('.os-menu-trigger').click()
    await page.getByRole('navigation', { name: 'Системное меню', exact: true }).getByRole('button', { name: 'Вернуть окна на место', exact: true }).click()
    await expect(catalog).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
    await page.getByRole('button', { name: 'Развернуть каталог', exact: true }).click()
    await expect(catalog).toHaveClass(/os-maximized/)
    await page.getByRole('button', { name: 'Восстановить размер каталога', exact: true }).click()
    await expect(catalog).not.toHaveClass(/os-maximized/)
    await page.getByRole('button', { name: 'Свернуть каталог', exact: true }).click()
    await expect(catalog).toHaveCount(0)
    await page.getByRole('button', { name: /Каталог свёрнут/ }).click()
    await expect(catalog).toBeVisible()
    await page.getByRole('button', { name: 'Закрыть каталог', exact: true }).click()
    await page.keyboard.press('Control+k')
    await expect(catalog).toBeVisible()
    await expect(page.getByRole('searchbox', { name: 'Поиск игры' })).toBeFocused()
    await page.keyboard.type('babbdi')
    await expect(page.locator('.os-game')).toHaveCount(1)

    await page.locator('.os-menu-trigger').click()
    await expect(page.getByRole('navigation', { name: 'Системное меню', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('navigation', { name: 'Системное меню', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Как установить перевод', exact: true }).click()
    await expect(page.getByRole('dialog')).toContainText('Способ установки зависит от игры')
    await page.keyboard.press('Escape')
    await page.locator('.os-menu-trigger').click()
    await page.getByRole('button', { name: 'О проекте', exact: true }).click()
    await expect(page.getByRole('dialog')).toContainText('Все русификаторы бесплатны')
  })

  test(`${theme}: narrow desktop and mobile filters remain usable`, async ({ page }) => {
    for (const width of [768, 360]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`/#/${theme}`)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (width === 360) {
        await page.locator('.os-welcome-window .os-primary-button').click()
        await expect(page.locator('.os-catalog-window .os-window-title')).toBeInViewport()
      }
      await selectStatus(page, theme, 'archive')
      await expect(page.locator('.os-game')).toHaveCount(1)
      await page.locator('.os-game').click()
      await expect(page.getByRole('dialog')).toContainText('Файлы для скачивания не опубликованы')
      await page.keyboard.press('Escape')
    }
  })
}

test('midnight: evening recommendation is visible beside the catalog', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/#/midnight')
  await page.locator('.midnight-feature-card').click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'missed messages.', exact: true })).toBeVisible()
})
