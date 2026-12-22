import { CHRISTMAS_STORAGE_KEY } from '~~/shared/christmas-theme/theme'

/**
 * The visitor's holiday decorations state, shared by the switch and the decorations.
 * `null` before mount, and for the whole visit out of season: the head script then sets no `data-christmas`.
 */
export function useChristmasTheme() {
  const isOn = useState<boolean | null>('christmas-theme', () => null)

  onMounted(() => {
    const state = document.documentElement.dataset.christmas
    if (state) isOn.value = state === 'on'
  })

  /**
   * Flips the decorations for this browser. "Off" is saved with the season, so it ends when the season does;
   * a storage failure must not prevent the visible change.
   */
  function toggle() {
    const root = document.documentElement
    const nextIsOn = !isOn.value
    isOn.value = nextIsOn
    root.dataset.christmas = nextIsOn ? 'on' : 'off'

    try {
      if (nextIsOn) localStorage.removeItem(CHRISTMAS_STORAGE_KEY)
      else localStorage.setItem(CHRISTMAS_STORAGE_KEY, `off:${root.dataset.christmasSeason}`)
    }
    catch (error) {
      console.error('Could not save the holiday decorations preference', error)
    }
  }

  return { isOn, toggle }
}
