import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'
import { CHRISTMAS_STORAGE_KEY, createChristmasThemeHeadScript, parseMonthDay, type ChristmasThemeConfig } from '../../../shared/christmas-theme/theme'

/** The exact file `nuxt.config.ts` inlines into the page head. */
const INIT_SOURCE = readFileSync(new URL('../../../app/assets/christmas-init.js', import.meta.url), 'utf8')
const OWNER_WINDOW: ChristmasThemeConfig = { isActive: true, autoSchedule: { enabled: true, start: '12-08', end: '01-18' } }
const MARCH_WINDOW: ChristmasThemeConfig = { isActive: true, autoSchedule: { enabled: true, start: '03-01', end: '03-10' } }
const EVERY_DAY: ChristmasThemeConfig = { isActive: true, autoSchedule: { enabled: false, start: '12-08', end: '01-18' } }

/**
 * Runs the produced head script the way a browser would, on a fixed local day, and returns what it set on <html>.
 * `stored` is the saved choice; `storageThrows` imitates storage blocked by the browser.
 */
function runHeadScript({ config, day, stored = null, storageThrows = false }: {
  config: ChristmasThemeConfig
  day: string
  stored?: string | null
  storageThrows?: boolean
}) {
  const script = createChristmasThemeHeadScript({ config, source: INIT_SOURCE })
  if (!script) throw new Error('The head script must exist for an active config')

  const now = new Date(`${day}T12:00:00`)
  const dataset: Record<string, string> = {}
  const consoleError = vi.fn()
  const localStorage = {
    getItem(key: string) {
      if (storageThrows) throw new Error('Storage is blocked')
      return key === CHRISTMAS_STORAGE_KEY ? stored : null
    }
  }
  const FixedDate = class extends Date {
    constructor() {
      super(now)
    }
  }
  runInNewContext(script, { document: { documentElement: { dataset } }, localStorage, Date: FixedDate, console: { error: consoleError } })

  return { christmas: dataset.christmas, season: dataset.christmasSeason, consoleError }
}

describe('Christmas theme dates', () => {
  it('turns MM-DD into the number the head script compares', () => {
    expect(parseMonthDay('12-08')).toBe(1208)
    expect(parseMonthDay('01-18')).toBe(118)
    expect(parseMonthDay('02-29')).toBe(229)
  })

  it('rejects days that do not exist and other formats', () => {
    for (const value of ['02-30', '13-01', '00-10', '04-31', '1-5', '12/08']) {
      expect(() => parseMonthDay(value)).toThrow(`got "${value}"`)
    }
  })
})

describe('Christmas theme head script', () => {
  it('is left out of the build when the theme is not active', () => {
    expect(createChristmasThemeHeadScript({ config: { ...OWNER_WINDOW, isActive: false }, source: INIT_SOURCE })).toBeNull()
  })

  it('fails the build for an invalid window', () => {
    const config: ChristmasThemeConfig = { ...OWNER_WINDOW, autoSchedule: { ...OWNER_WINDOW.autoSchedule, end: '02-30' } }
    expect(() => createChristmasThemeHeadScript({ config, source: INIT_SOURCE })).toThrow('"02-30"')
  })

  it('shows the theme from December 8 to January 18 across the new year, both days included', () => {
    const expected = {
      '2026-12-07': undefined, '2026-12-08': 'on', '2026-12-31': 'on', '2027-01-01': 'on',
      '2027-01-18': 'on', '2027-01-19': undefined, '2027-07-01': undefined
    }
    for (const [day, state] of Object.entries(expected)) {
      expect(runHeadScript({ config: OWNER_WINDOW, day }).christmas, day).toBe(state)
    }
  })

  it('handles a window inside one year', () => {
    const expected = { '2027-02-28': undefined, '2027-03-01': 'on', '2027-03-10': 'on', '2027-03-11': undefined }
    for (const [day, state] of Object.entries(expected)) {
      expect(runHeadScript({ config: MARCH_WINDOW, day }).christmas, day).toBe(state)
    }
  })

  it('shows the theme every day when the schedule is off', () => {
    expect(runHeadScript({ config: EVERY_DAY, day: '2027-07-01' })).toMatchObject({ christmas: 'on', season: 'always' })
    expect(runHeadScript({ config: EVERY_DAY, day: '2027-07-01', stored: 'off:always' }).christmas).toBe('off')
  })

  it('names the season after the year it started', () => {
    expect(runHeadScript({ config: OWNER_WINDOW, day: '2026-12-20' }).season).toBe('2026')
    expect(runHeadScript({ config: OWNER_WINDOW, day: '2027-01-10' }).season).toBe('2026')
    expect(runHeadScript({ config: MARCH_WINDOW, day: '2026-03-05' }).season).toBe('2026')
  })

  it('keeps the decorations off for the rest of the season and turns them on again next season', () => {
    expect(runHeadScript({ config: OWNER_WINDOW, day: '2027-01-10', stored: 'off:2026' }).christmas).toBe('off')
    expect(runHeadScript({ config: OWNER_WINDOW, day: '2026-12-20', stored: 'off:2025' }).christmas).toBe('on')
  })

  it('shows the decorations and logs the error when storage is blocked', () => {
    const result = runHeadScript({ config: OWNER_WINDOW, day: '2026-12-20', storageThrows: true })
    expect(result.christmas).toBe('on')
    expect(result.consoleError).toHaveBeenCalledTimes(1)
  })
})
