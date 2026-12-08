import { test as base } from '@playwright/test'

export * from '@playwright/test'

/**
 * The next noon on `month`/`day` that is not earlier than now. Tests never move the clock back: with a clock before
 * the build, a reload of a generated page loses its content (found in pagination.spec.ts).
 */
function nextCalendarDay({ month, day }: { month: number, day: number }) {
  const now = new Date()
  const candidate = new Date(now.getFullYear(), month - 1, day, 12)
  if (candidate < now) candidate.setFullYear(now.getFullYear() + 1)

  return candidate
}

/** A day outside the Christmas theme's window (December 8 to January 18), so pages look as they do most of the year. */
export const OUT_OF_SEASON_DAY = nextCalendarDay({ month: 3, day: 1 })
/** A day inside the window, for tests of the Christmas theme; its season is named after its own year. */
export const IN_SEASON_DAY = nextCalendarDay({ month: 12, day: 20 })

/**
 * Every test runs on a fixed day, so the result never depends on the real calendar: the Christmas theme is checked in
 * the browser against the local date. A file opts in with `test.use({ calendarDay: IN_SEASON_DAY })`.
 * `setFixedTime` freezes the date but keeps timers and animation frames running.
 */
export const test = base.extend<{ calendarDay: Date, fixedCalendar: undefined }>({
  calendarDay: [OUT_OF_SEASON_DAY, { option: true }],
  fixedCalendar: [async ({ page, calendarDay }, use) => {
    await page.clock.setFixedTime(calendarDay)
    await use(undefined)
  }, { auto: true }]
})
