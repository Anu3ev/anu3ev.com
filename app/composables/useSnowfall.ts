import type { Ref } from 'vue'
import { PHONE_BREAKPOINT } from '~~/shared/christmas-garland'

/** Square CSS pixels per flake: one flake per 11 000 px² on wide screens, fewer on phones, where the tab bar blurs what is under it. */
const FLAKE_AREA = 11_000
const PHONE_FLAKE_AREA = 16_000
/** Canvas pixels per CSS pixel are capped, so a large screen does not allocate a huge canvas. */
const MAX_PIXEL_RATIO = 2
/** Speeds are written for a 60 fps frame and scaled by the real frame time. */
const FRAME_MS = 1000 / 60

interface Flake {
  x: number
  y: number
  radius: number
  speed: number
  alpha: number
  phase: number
}

/**
 * Draws falling snow on `canvas` while `isOn` is true. The loop stops when the decorations are off, the tab is hidden
 * or the visitor prefers reduced motion (then one still frame is drawn). The flake colour comes from the
 * `--snow-color` token and is read again when the theme changes. Nothing is allocated out of season (`isOn` stays
 * `null`); listeners are added on the first known state and removed on unmount.
 */
export function useSnowfall({ canvas, isOn }: { canvas: Readonly<Ref<HTMLCanvasElement | null>>, isOn: Ref<boolean | null> }) {
  const reducedMotion = import.meta.client ? matchMedia('(prefers-reduced-motion: reduce)') : null
  let flakes: Flake[] = []
  let colour = ''
  let frame = 0
  let lastTime = 0
  let themeObserver: MutationObserver | undefined
  let isStarted = false

  /** Fits the canvas to the window and creates a flake set for its area. */
  function resize() {
    const element = canvas.value
    if (!element) return

    const pixelRatio = Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1)
    const { innerWidth: width, innerHeight: height } = window
    element.width = Math.round(width * pixelRatio)
    element.height = Math.round(height * pixelRatio)
    element.getContext('2d')?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

    const flakeArea = width <= PHONE_BREAKPOINT ? PHONE_FLAKE_AREA : FLAKE_AREA
    flakes = Array.from({ length: Math.round(width * height / flakeArea) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.8 + Math.random() * 1.8,
      speed: 0.25 + Math.random() * 0.5,
      alpha: 0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2
    }))
    paint({ time: performance.now(), step: 0 })
  }

  /** Draws one frame; `step` is how many 60 fps frames passed, 0 for a still frame. */
  function paint({ time, step }: { time: number, step: number }) {
    const painter = canvas.value?.getContext('2d')
    if (!painter) return

    const { innerWidth: width, innerHeight: height } = window
    painter.clearRect(0, 0, width, height)
    painter.fillStyle = colour
    for (const flake of flakes) {
      flake.y += flake.speed * step
      if (flake.y > height + 4) Object.assign(flake, { y: -4, x: Math.random() * width })

      painter.globalAlpha = flake.alpha
      painter.beginPath()
      painter.arc(flake.x + Math.sin(time / 1800 + flake.phase) * 8, flake.y, flake.radius, 0, Math.PI * 2)
      painter.fill()
    }
    painter.globalAlpha = 1
  }

  /** One animation frame; it schedules the next one until `sync` cancels the loop. */
  function tick(time: number) {
    paint({ time, step: lastTime ? (time - lastTime) / FRAME_MS : 0 })
    lastTime = time
    frame = requestAnimationFrame(tick)
  }

  /** Starts or stops the loop to match the switch, the tab visibility and the motion preference. */
  function sync() {
    cancelAnimationFrame(frame)
    frame = 0
    lastTime = 0
    if (!isOn.value || document.hidden) return
    if (reducedMotion?.matches) {
      paint({ time: performance.now(), step: 0 })
      return
    }

    frame = requestAnimationFrame(tick)
  }

  /** The canvas cannot read CSS tokens itself, so the colour is copied from the root element. */
  function readColour() {
    colour = getComputedStyle(document.documentElement).getPropertyValue('--snow-color').trim()
    if (!frame) paint({ time: performance.now(), step: 0 })
  }

  /** Sizes the canvas and adds the listeners once the season state is known; out of season it never runs. */
  function start() {
    if (isStarted || isOn.value === null) return

    isStarted = true
    readColour()
    resize()
    themeObserver = new MutationObserver(readColour)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', sync)
    reducedMotion?.addEventListener('change', sync)
  }

  onMounted(() => {
    start()
    sync()
  })

  watch(isOn, () => {
    start()
    sync()
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    themeObserver?.disconnect()
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', sync)
    reducedMotion?.removeEventListener('change', sync)
  })
}
