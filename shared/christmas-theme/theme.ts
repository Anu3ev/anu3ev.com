/** A calendar day without a year, written `MM-DD`, for example `'12-08'`. */
export type MonthDay = `${string}-${string}`

/** The shape of the Christmas theme switch; see `CHRISTMAS_THEME`. */
export interface ChristmasThemeConfig {
  isActive: boolean
  autoSchedule: {
    enabled: boolean
    start: MonthDay
    end: MonthDay
  }
}

/**
 * The only switch for the Christmas theme: snow, the garland and the holiday decorations switch in the top bar.
 * - `isActive: false` removes the head script, the switch and the decorations from the build.
 * - `autoSchedule.enabled: true` shows the theme only from `start` to `end`, both days included, every year.
 *   A `start` later than `end` crosses the new year. The days follow the visitor's local calendar.
 * - `autoSchedule.enabled: false` shows the theme every day while `isActive` is true.
 * A change here needs a release; the build fails if a date is not a real `MM-DD` day.
 */
export const CHRISTMAS_THEME = {
  isActive: true,
  autoSchedule: {
    enabled: true,
    start: '12-08',
    end: '01-18'
  }
} satisfies ChristmasThemeConfig

/** Browser storage key for a visitor who turned the decorations off; the value is `off:<season>`. */
export const CHRISTMAS_STORAGE_KEY = 'anu3ev-christmas-theme'

/** Days in each month of a leap year, so `02-29` is accepted. */
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** Turns `'12-08'` into `1208`, the number the head script compares; throws for a day that does not exist. */
export function parseMonthDay(value: string) {
  const match = /^(\d{2})-(\d{2})$/.exec(value)
  const month = Number(match?.[1])
  const day = Number(match?.[2])
  const daysInMonth = DAYS_IN_MONTH[month - 1] ?? 0
  if (!match || day < 1 || day > daysInMonth) throw new Error(`Christmas theme date must be a real MM-DD day, got "${value}"`)

  return month * 100 + day
}

/**
 * Builds the inline head script from `app/assets/christmas-init.js` (`source`), or `null` when the theme is off.
 * The date rule lives only in that file; this side validates the config and passes it the storage key and the window
 * (`null` when the schedule is off, meaning every day).
 */
export function createChristmasThemeHeadScript({ config, source }: { config: ChristmasThemeConfig, source: string }) {
  if (!config.isActive) return null

  const { enabled, start, end } = config.autoSchedule
  const dateWindow = { start: parseMonthDay(start), end: parseMonthDay(end) }
  const options = { storageKey: CHRISTMAS_STORAGE_KEY, dateWindow: enabled ? dateWindow : null }

  return `(${source.trim()})(${JSON.stringify(options)})`
}
