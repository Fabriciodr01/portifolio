import { expect, test } from '@playwright/test'

const BASE = '/portifolio/'
const SECTIONS = ['hero', 'projects', 'experience', 'certificates', 'contact']
const locales = [
  { path: BASE, lang: 'en-US', h2: "Where I've worked" },
  { path: `${BASE}pt-br`, lang: 'pt-BR', h2: 'Onde trabalhei' },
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
      for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toBeAttached()
      await expect(page.getByRole('heading', { level: 2, name: h2 })).toBeVisible()
      await page.waitForLoadState('networkidle')
      // Every image loaded (no 404 from a wrong base path).
      const broken = await page.$$eval('img', (imgs) =>
        imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
      )
      expect(broken).toEqual([])
      expect(errors).toEqual([])
    })

    test('nothing overflows the viewport horizontally', async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }))
      expect(scroll).toBeLessThanOrEqual(client)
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

    test('project carousel works from buttons and keyboard', async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const slides = page.locator('#projects [aria-roledescription="slide"]')
      await expect(slides).toHaveCount(3)
      const dots = page.locator('#projects button[aria-current]')
      await expect(dots.first()).toHaveAccessibleName(/1/)

      await page.locator('#projects button[aria-controls="projects-track"]').nth(1).click()
      await expect(page.locator('#projects button[aria-current="true"]')).toHaveAccessibleName(/2/)

      await page.locator('#projects [aria-roledescription="carousel"]').focus()
      await slides.nth(1).locator('a, button').first().focus()
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('#projects button[aria-current="true"]')).toHaveAccessibleName(/3/)
    })
  })
}

test('search palette opens with the keyboard and jumps to a section', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'keyboard shortcut is desktop only')
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.type('certif')
  await expect(dialog.getByRole('option').first()).toContainText('Certificates')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#certificates$/)
})

test('language switch keeps the reader on the same section', async ({ page }, info) => {
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, document.getElementById('experience')!.offsetTop - 40))
  await page.waitForTimeout(300)
  const before = await page.evaluate(() => document.getElementById('experience')!.getBoundingClientRect().top)
  // On phones the switch lives in the menu.
  // dispatchEvent: Playwright's click() scrolls the sticky button into view, which moves the page.
  if (info.project.name === 'mobile')
    await page.getByRole('button', { name: 'Open menu' }).dispatchEvent('click')
  // DOM click: Playwright's click() would first scroll the sticky header link into view.
  await page
    .getByRole('link', { name: /Mudar para português/ })
    .first()
    .dispatchEvent('click')
  await expect(page).toHaveURL(/\/pt-br/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.waitForTimeout(900)
  const after = await page.evaluate(() => document.getElementById('experience')!.getBoundingClientRect().top)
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
  await dialog.getByRole('link', { name: 'Certificates' }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#certificates$/)
})

test('carousel swipes on touch screens', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only')
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const track = page.locator('#projects-track')
  await track.scrollIntoViewIfNeeded()
  const box = (await track.boundingBox())!
  const y = box.y + 120
  await page.mouse.move(box.x + box.width * 0.8, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.1, y, { steps: 12 })
  await page.mouse.up()
  await expect(page.locator('#projects button[aria-current="true"]')).toHaveAccessibleName(/2/)
})
