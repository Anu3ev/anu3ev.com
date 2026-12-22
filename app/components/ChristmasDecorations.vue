<script setup lang="ts">
import { createGarlandLayout, type GarlandLayout, type GarlandLight } from '~~/shared/christmas-theme/garland'

/** Light sizes and opacity at the far end of a strand, so long strands end softly. */
const FADED_SIZE = 0.55
const FADED_OPACITY = 0.35
/** Each strand starts its sway this much later than the one before it. */
const SWAY_STEP_SECONDS = 0.6
/** Room under the lowest light for its glow, which reaches 9 px past the centre. */
const GLOW_ROOM = 12

const { isOn } = useChristmasTheme()
const snowCanvas = useTemplateRef<HTMLCanvasElement>('snowCanvas')
const layout = shallowRef<GarlandLayout | null>(null)
const viewportWidth = ref(0)
let topbarObserver: ResizeObserver | undefined

useSnowfall({ canvas: snowCanvas, isOn })

/** The drawing ends just under the lowest light's glow, so it never makes the page longer. */
const drawingHeight = computed(() => (layout.value?.bottom ?? 0) + GLOW_ROOM)

/** The header string first, then the strands; only strands sway. */
const garlandStrings = computed(() => {
  if (!layout.value) return []

  return [
    { ...layout.value.header, sways: false },
    ...layout.value.strands.map(strand => ({ ...strand, sways: true }))
  ]
})

/**
 * Measures the default layout: the line under the top bar, the left edge of the sidebar and the right edge of the
 * main column, all in page coordinates. Out of season (`isOn` is `null`) nothing is drawn, so nothing is measured.
 */
function measure() {
  const topbar = document.querySelector('.page-topbar')
  const sidebar = document.querySelector('.site-sidebar')
  const mainColumn = document.querySelector('.main-column')
  if (isOn.value === null || !topbar || !sidebar || !mainColumn) return

  const width = document.documentElement.clientWidth
  layout.value = createGarlandLayout({
    viewportWidth: width,
    contentLeft: sidebar.getBoundingClientRect().left,
    contentRight: mainColumn.getBoundingClientRect().right,
    // The middle of the top bar's 1 px bottom border.
    lineY: topbar.getBoundingClientRect().bottom + scrollY - 0.5
  })
  viewportWidth.value = width
}

/** Places a light and shrinks and dims it towards the end of its strand. */
function lightAttributes(light: GarlandLight) {
  const size = 1 - (1 - FADED_SIZE) * light.fade

  return {
    class: `christmas-light christmas-phase-${light.phase}`,
    transform: `translate(${light.x.toFixed(1)} ${light.y.toFixed(1)}) scale(${size.toFixed(2)})`,
    opacity: (1 - (1 - FADED_OPACITY) * light.fade).toFixed(2)
  }
}

onMounted(() => {
  measure()
  const topbar = document.querySelector('.page-topbar')
  if (topbar) {
    topbarObserver = new ResizeObserver(measure)
    topbarObserver.observe(topbar)
  }
  window.addEventListener('resize', measure, { passive: true })
})

onBeforeUnmount(() => {
  topbarObserver?.disconnect()
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <!-- Snow sits under all content and the garland above the sidebar; CSS shows both only in season and fades them when off. -->
  <canvas
    ref="snowCanvas"
    class="christmas-snow"
    aria-hidden="true"
  />
  <svg
    v-if="layout"
    class="christmas-garland"
    :width="viewportWidth"
    :height="drawingHeight"
    :viewBox="`0 0 ${viewportWidth} ${drawingHeight}`"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <radialGradient id="christmas-halo">
        <stop offset="0" class="christmas-halo-stop" />
        <stop offset="1" class="christmas-halo-stop" stop-opacity="0" />
      </radialGradient>
    </defs>

    <g
      v-for="(garlandString, index) in garlandStrings"
      :key="garlandString.wire"
      :class="{ 'christmas-strand': garlandString.sways }"
      :style="garlandString.sways ? { '--sway-delay': `${-index * SWAY_STEP_SECONDS}s` } : undefined"
    >
      <path class="christmas-wire" :d="garlandString.wire" />
      <g
        v-for="light in garlandString.lights"
        :key="`${light.x}-${light.y}`"
        v-bind="lightAttributes(light)"
      >
        <circle class="christmas-halo" r="9" fill="url(#christmas-halo)" />
        <circle class="christmas-bulb" r="3.2" />
        <circle class="christmas-shine" cx="-1" cy="-1.1" r="1" />
      </g>
    </g>
  </svg>
</template>
