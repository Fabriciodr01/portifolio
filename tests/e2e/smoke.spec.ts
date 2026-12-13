import { expect, test } from '@playwright/test'

const BASE = '/portifolio/'
const locales = [
  { path: BASE, lang: 'en-US', h2: 'Experience.' },
  { path: `${BASE}pt-br`, lang: 'pt-BR', h2: 'Experiência.' },
]

for (const { path, lang, h2 } of locales) {
  test.describe(lang, () => {
    test('renders every section without console errors', async ({ page }) => {
      const errors: string[] = []
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      page.on('pageerror', (e) => errors.push(e.message))

      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('h1')).toHaveCount(1)
      for (const id of ['hero', 'experience', 'projects', 'certificates', 'contact']) {
        await expect(page.locator(`section#${id}`)).toBeAttached()
      }
      await expect(page.getByRole('heading', { level: 2, name: h2 })).toBeVisible()
      await page.waitForLoadState('networkidle')
      expect(errors).toEqual([])
    })

    test('theme follows the system and toggles', async ({ page }, info) => {
      await page.goto(path)
      const html = page.locator('html')
      if (info.project.name === 'dark') await expect(html).toHaveClass(/\bdark\b/)
      else await expect(html).not.toHaveClass(/\bdark\b/)

      const toggle = page.getByRole('button', { name: /^(Color theme|Tema de cores):/ })
      await toggle.click() // system → light
      await toggle.click() // light → dark
      await expect(html).toHaveClass(/\bdark\b/)
    })

    test('experience tabs and carousel work from the keyboard', async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const tabs = page.locator('#experience [role="tab"]')
      await expect(tabs).toHaveCount(2)
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
      await tabs.first().focus()
      await page.keyboard.press('ArrowDown')
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
      await expect(page.locator('#experience [role="tabpanel"][data-state="active"] h3')).toHaveText('Happy')

      await expect(page.locator('#projects [aria-roledescription="slide"]')).toHaveCount(3)
    })
  })
}

test('language switch keeps the reader on the same section', async ({ page }) => {
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, document.getElementById('projects')!.offsetTop - 40))
  await page.waitForTimeout(300)
  const before = await page.evaluate(() => document.getElementById('projects')!.getBoundingClientRect().top)
  // DOM click: Playwright's click() would first scroll the sticky header link into view.
  await page.getByRole('link', { name: 'Mudar para português' }).dispatchEvent('click')
  await expect(page).toHaveURL(/\/pt-br/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.waitForTimeout(900)
  const after = await page.evaluate(() => document.getElementById('projects')!.getBoundingClientRect().top)
  expect(Math.abs(after - before)).toBeLessThan(24)
})

test.describe('browser language detection', () => {
  test.use({ locale: 'pt-BR' })

  test('redirects / to /pt-br before hydration (no mismatch)', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(BASE)
    await expect(page).toHaveURL(/\/pt-br$/)
    await page.waitForLoadState('networkidle')
    expect(errors).toEqual([])
  })

  test('an explicit choice wins over the browser language', async ({ page, context }) => {
    await context.addCookies([{ name: 'i18n_locale', value: 'en-US', url: 'http://localhost:4173' }])
    await page.goto(BASE)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  })
})

test('mobile menu opens, navigates and returns focus', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only')
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const button = page.getByRole('button', { name: 'Open menu' })
  await button.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(button).toBeFocused()
  await button.click()
  await dialog.getByRole('link', { name: 'Projects' }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#projects$/)
})
