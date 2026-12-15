import { expect, test } from '@playwright/test'

const BASE = '/portifolio/'
const SECTIONS = ['hero', 'projects', 'experience', 'skills', 'certificates', 'contact']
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

    test('theme follows the system and toggles light/dark', async ({ page }, info) => {
      await page.goto(path)
      const html = page.locator('html')
      const startsDark = info.project.name === 'dark'
      if (startsDark) await expect(html).toHaveClass(/\bdark\b/)
      else await expect(html).not.toHaveClass(/\bdark\b/)

      const toggle = page.getByRole('button', { name: /^(Color theme|Tema de cores):/ })
      await toggle.click()
      if (startsDark) await expect(html).not.toHaveClass(/\bdark\b/)
      else await expect(html).toHaveClass(/\bdark\b/)
      await toggle.click()
      if (startsDark) await expect(html).toHaveClass(/\bdark\b/)
      else await expect(html).not.toHaveClass(/\bdark\b/)
    })

    test('project carousel works from arrows, dots and keyboard', async ({ page }, info) => {
      // Reduced motion turns the auto-scroll off, so positions stay put while the test runs.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const slides = page.locator('#projects [aria-roledescription="slide"]')
      await expect(slides).toHaveCount(3)
      const dots = page.locator('#projects button[aria-current]')
      await expect(dots.first()).toHaveAccessibleName(/1/)

      if (info.project.name === 'mobile') {
        await page.locator('#projects button:not([aria-controls])').nth(1).click()
      } else {
        // The arrow on the right half appears while the pointer is over that half.
        // On the first slide only "next" exists: there is nothing to go back to.
        const arrows = page.locator('#projects button[aria-controls="projects-track"]')
        await expect(arrows).toHaveCount(1)
        const next = arrows.first()
        await expect(next).toHaveCSS('opacity', '0')
        const track = page.locator('#projects-track')
        const box = (await track.boundingBox())!
        await track.hover({ position: { x: box.width * 0.8, y: 80 } })
        await expect(next).toHaveCSS('opacity', '1')
        await next.click()
      }
      await expect(page.locator('#projects button[aria-current="true"]')).toHaveAccessibleName(/2/)

      await page.locator('#projects button[aria-current="true"]').focus()
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('#projects button[aria-current="true"]')).toHaveAccessibleName(/3/)
    })
  })
}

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
  await page.emulateMedia({ reducedMotion: 'reduce' })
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

test('back-to-top arrow shows at the bottom (desktop) and returns to the top', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'desktop only')
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const arrow = page.getByRole('button', { name: 'Back to top' })
  await expect(arrow).toBeHidden()
  await page.evaluate(() => window.scrollTo(0, document.getElementById('experience')!.offsetTop))
  await expect(arrow).toBeHidden()
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(arrow).toBeVisible()
  await arrow.click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(arrow).toBeHidden()
})

test('focus moves to the other arrow when the clicked one disappears', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'arrows are for hover devices')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const next = page.getByRole('button', { name: 'Next project' })
  await next.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(next).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Previous project' })).toBeFocused()
})

test('a quick double theme click switches twice without console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const html = page.locator('html')
  const startsDark = await html.evaluate((el) => el.classList.contains('dark'))
  const toggle = page.getByRole('button', { name: /^Color theme:/ })
  await toggle.click()
  await toggle.click({ delay: 0 })
  await page.waitForTimeout(900)
  expect(await html.evaluate((el) => el.classList.contains('dark'))).toBe(startsDark)
  expect(errors).toEqual([])
})

test('experience timeline fills as the page scrolls', async ({ page }) => {
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const fill = page.locator('#experience .fill')
  const height = () => fill.evaluate((el) => el.getBoundingClientRect().height)
  await page.evaluate(() => window.scrollTo(0, document.getElementById('experience')!.offsetTop - 600))
  await page.waitForTimeout(150)
  const before = await height()
  await page.evaluate(() => window.scrollBy(0, 600))
  await expect.poll(height).toBeGreaterThan(before)
  await expect(page.locator('#experience .row.on').first()).toBeVisible()
})

test('a skill lights up its connections and opens a transmission', async ({ page }, info) => {
  await page.goto(BASE)
  await page.locator('#skills').scrollIntoViewIfNeeded()
  const live = page.locator('#skills [aria-live="polite"]')
  if (info.project.name === 'mobile') {
    await page.locator('#skills .pill', { hasText: /^\s*Vue\s*$/ }).tap()
    await expect(page.locator('#skills .pill.hot')).toHaveCount(1)
    await expect(page.locator('#skills .pill.nb').first()).toBeVisible()
  } else {
    await expect(page.locator('#skills .graph.ready')).toBeVisible()
    await page.locator('#skills .node', { hasText: /^\s*Vue\s*$/ }).hover()
    await expect(page.locator('#skills .node.hot')).toHaveCount(1)
    expect(await page.locator('#skills .node.nb').count()).toBeGreaterThan(0)
  }
  await expect(live).toContainText(/Vue · used in .*Often paired with/)
})

test('the certificate view switch is remembered', async ({ page }) => {
  await page.goto(BASE)
  const list = page.getByRole('button', { name: 'List', exact: true })
  await expect(page.getByRole('button', { name: 'Cards', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await list.click()
  await expect(list).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(page.getByRole('button', { name: 'List', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('#certificates .list')).toBeAttached()
})
