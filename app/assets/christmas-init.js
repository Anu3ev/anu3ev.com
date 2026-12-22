/**
 * Applies the Christmas theme state before the first paint. `nuxt.config.ts` calls this function with the options built
 * by `createChristmasThemeHeadScript` in `shared/christmas-theme/theme.ts`: the storage key and the yearly window as `MMDD`
 * numbers (`dateWindow: null` means every day). Out of season it sets nothing, so the page looks as usual. In season it
 * sets `data-christmas` to `off` when the visitor turned the decorations off this season, otherwise to `on`.
 * Storage can be blocked by the browser.
 */
({ storageKey, dateWindow }) => {
  const root = document.documentElement
  const today = new Date()
  const monthDay = (today.getMonth() + 1) * 100 + today.getDate()

  const isInSeason = (() => {
    if (!dateWindow) return true
    if (dateWindow.start <= dateWindow.end) return monthDay >= dateWindow.start && monthDay <= dateWindow.end

    return monthDay >= dateWindow.start || monthDay <= dateWindow.end
  })()
  if (!isInSeason) return

  // A season is named after the year it started: January days of a window that crosses the new year belong to last year.
  const season = (() => {
    if (!dateWindow) return 'always'
    const startedLastYear = dateWindow.start > dateWindow.end && monthDay <= dateWindow.end

    return String(today.getFullYear() - (startedLastYear ? 1 : 0))
  })()
  root.dataset.christmasSeason = season

  try {
    root.dataset.christmas = localStorage.getItem(storageKey) === `off:${season}` ? 'off' : 'on'
  }
  catch (error) {
    root.dataset.christmas = 'on'
    console.error('Could not read the holiday decorations preference', error)
  }
}
