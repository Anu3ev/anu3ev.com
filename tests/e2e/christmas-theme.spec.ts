import { IN_SEASON_DAY, expect, test, type Page } from './fixtures'
import { readContentInventory } from '../../scripts/lib/content'
import { createPublicPaths } from '../../scripts/lib/routes'

/** Every prerendered page, so a page added later is covered without editing this file. */
const PUBLIC_PATHS = createPublicPaths(readContentInventory())
const SWITCH_NAMES = { en: 'Holiday decorations', ru: 'Праздничное оформление' }
/** The visible top bar controls, in their expected order. */
const TOPBAR_CONTROLS = ['language-link', 'christmas-switch', 'theme-switch']
/** Longer than the 0.3 s fade, so the computed opacity has settled. */
const FADE_SETTLED_MS = 600

/** The holiday switch for a page's language. */
function holidaySwitch({ page, path }: { page: Page, path: string }) {
  const name = path.startsWith('/ru') ? SWITCH_NAMES.ru : SWITCH_NAMES.en

  return page.getByRole('switch', { name, exact: true })
}

test('out of season the top bar and the page look as usual', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main h1')).toHaveCount(1)
  await expect(page.locator('html')).not.toHaveAttribute('data-christmas')
  await expect(page.locator('.christmas-switch')).toBeHidden()
  await expect(page.locator('.christmas-snow')).toBeHidden()
  await expect(page.locator('.christmas-garland')).toHaveCount(0)
})

test.describe('in the Christmas season', () => {
  test.use({ calendarDay: IN_SEASON_DAY })

  test('every page shows the decorations and the switch between the language link and the theme switch', async ({ page }) => {
    test.setTimeout(PUBLIC_PATHS.length * 4000 + 10_000)

    for (const path of [...PUBLIC_PATHS, '/no-such-page/']) {
      await page.goto(path)
      const control = holidaySwitch({ page, path })
      await expect(control, path).toBeEnabled()
      await expect(page.locator('.christmas-garland'), path).toBeVisible()
      await expect(page.locator('.christmas-snow'), path).toBeVisible()

      const order = await page.locator('.topbar-controls').evaluate((controls, names) => [...controls.children]
        .filter(child => getComputedStyle(child).display !== 'none')
        .map(child => names.find(name => child.classList.contains(name))), TOPBAR_CONTROLS)
      expect(order, path).toEqual(TOPBAR_CONTROLS)
    }
  })

  test('the switch turns the decorations off for the season and back on', async ({ page }) => {
    await page.goto('/')
    const control = holidaySwitch({ page, path: '/' })
    await expect(control).toHaveAttribute('aria-checked', 'true')

    await control.click()
    await expect(control).toHaveAttribute('aria-checked', 'false')
    await expect(page.locator('html')).toHaveAttribute('data-christmas', 'off')
    await page.waitForTimeout(FADE_SETTLED_MS)
    await expect(page.locator('.christmas-garland')).toHaveCSS('opacity', '0')
    expect(await page.evaluate(() => localStorage.getItem('anu3ev-christmas-theme'))).toBe(`off:${IN_SEASON_DAY.getFullYear()}`)

    await page.reload()
    await expect(holidaySwitch({ page, path: '/' })).toHaveAttribute('aria-checked', 'false')
    await holidaySwitch({ page, path: '/' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-christmas', 'on')
    expect(await page.evaluate(() => localStorage.getItem('anu3ev-christmas-theme'))).toBeNull()
  })

  test('the keyboard reaches and toggles the switch', async ({ page }) => {
    await page.goto('/')
    const control = holidaySwitch({ page, path: '/' })
    await expect(control).toBeEnabled()
    await page.locator('.language-link').focus()
    await page.keyboard.press('Tab')
    await expect(control).toBeFocused()
    await page.keyboard.press('Space')
    await expect(control).toHaveAttribute('aria-checked', 'false')
    await page.keyboard.press('Enter')
    await expect(control).toHaveAttribute('aria-checked', 'true')
  })

  test('fast theme switching keeps the same garland and only changes the bulb look', async ({ page }) => {
    await page.goto('/')
    const garland = page.locator('.christmas-garland')
    await expect(garland).toBeVisible()
    await garland.evaluate((element) => {
      element.setAttribute('data-test-original', '')
    })
    const bulb = page.locator('.christmas-bulb').first()
    const darkFill = await bulb.evaluate(element => getComputedStyle(element).fill)

    const themeSwitch = page.getByRole('switch', { name: 'Dark theme', exact: true })
    for (let click = 0; click < 5; click++) await themeSwitch.click()

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('.christmas-garland[data-test-original]')).toHaveCount(1)
    await expect(page.locator('.christmas-garland')).toHaveCount(1)
    await expect.poll(() => bulb.evaluate(element => getComputedStyle(element).fill)).not.toBe(darkFill)
    await expect(page.locator('.christmas-halo').first()).toHaveCSS('opacity', '0')
  })

  test('the header string passes over the sidebar logo and the logo still works', async ({ page }) => {
    await page.setViewportSize({ width: 1904, height: 906 })
    await page.goto('/work/')
    await expect(page.locator('.christmas-garland')).toBeVisible()
    await page.evaluate(() => scrollTo({ top: 24, behavior: 'instant' }))

    // elementsFromPoint skips elements with pointer-events: none, so the check turns them on for the garland here only.
    const garlandIsOnTop = await page.evaluate(() => {
      document.querySelector<SVGElement>('.christmas-garland')!.style.pointerEvents = 'auto'
      const logo = document.querySelector('.wordmark')!.getBoundingClientRect()
      const light = [...document.querySelectorAll('.christmas-bulb')]
        .map(bulb => bulb.getBoundingClientRect())
        .find(box => box.left >= logo.left && box.right <= logo.right && box.top >= logo.top && box.bottom <= logo.bottom)
      if (!light) return 'no light over the logo'

      const stack = document.elementsFromPoint(light.left + light.width / 2, light.top + light.height / 2)
      const garlandIndex = stack.findIndex(element => element.closest('.christmas-garland'))
      const logoIndex = stack.findIndex(element => element.closest('.wordmark'))
      document.querySelector<SVGElement>('.christmas-garland')!.style.pointerEvents = ''
      return garlandIndex >= 0 && garlandIndex < logoIndex ? 'garland on top' : 'logo on top'
    })
    expect(garlandIsOnTop).toBe('garland on top')

    await page.locator('.wordmark').click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('reduced motion stops the flicker, the sway and the snow', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('.christmas-garland')).toBeVisible()

    const animations = await page.locator('.christmas-garland').evaluate(element => element.getAnimations({ subtree: true }).length)
    expect(animations).toBe(0)
    const firstFrame = await page.locator('.christmas-snow').evaluate(canvas => (canvas as HTMLCanvasElement).toDataURL())
    await page.waitForTimeout(500)
    const secondFrame = await page.locator('.christmas-snow').evaluate(canvas => (canvas as HTMLCanvasElement).toDataURL())
    expect(secondFrame).toBe(firstFrame)
  })

  for (const width of [320, 402]) {
    test(`a ${width} px phone gets the looped string, no strands and no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 874 })
      await page.goto('/ru/')
      await expect(page.locator('.christmas-garland')).toBeVisible()
      await expect(page.locator('.christmas-strand')).toHaveCount(0)
      expect(await page.locator('.christmas-wire').first().getAttribute('d')).toContain('Q')
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
    })
  }

  test('the snow stays in place when a phone browser shows or hides its address bar', async ({ page }) => {
    // A still frame makes the snow comparable; the address bar is imitated by making the window 60 px shorter.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 402, height: 874 })
    await page.goto('/')
    const snow = page.locator('.christmas-snow')
    await expect(snow).toBeVisible()

    /** A SHA-256 fingerprint of the top 600 CSS pixels of the snow, which stay on screen with or without the address bar. */
    const readTopSnow = () => snow.evaluate(async (canvas: HTMLCanvasElement) => {
      const scale = canvas.width / canvas.clientWidth
      const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, Math.round(600 * scale)).data
      const digest = await crypto.subtle.digest('SHA-256', pixels)

      return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
    })
    const before = await readTopSnow()

    await page.setViewportSize({ width: 402, height: 814 })
    await page.waitForTimeout(300)
    expect(await readTopSnow()).toBe(before)
  })
})
