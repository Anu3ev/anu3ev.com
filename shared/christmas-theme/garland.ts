/** Distance between lights on the header string; strands hang at multiples of it, halfway between two lights. */
export const LIGHT_STEP = 44
/** A side margin narrower than this gets no strands. */
const MIN_STRAND_MARGIN = 120
/** Strands per side at most, as in the approved mockup at 1920 px. */
export const MAX_STRANDS = 9
/** The site's phone breakpoint (main.css): phones get a looped string, no strands and less snow. */
export const PHONE_BREAKPOINT = 760
/** Lights on a strand are this far apart; neighbouring strands start half a step apart. */
const STRAND_LIGHT_STEP = 40
/** Strand lengths form one slant: the strand at the window edge is the longest, each next one is shorter by `step`. */
const LEFT_CURTAIN = { longest: 760, step: 55 }
const RIGHT_CURTAIN = { longest: 360, step: 25 }
/** The phone string: three loops, shallower than the 32 px space above the page heading. */
const PHONE_LOOPS = 3
const PHONE_LOOP_DEPTH = 8
const PHONE_LIGHT_STEP = 30
/** Flicker runs in this many groups with different delays, so lights never blink together. */
const FLICKER_PHASES = 3

export interface GarlandLight {
  x: number
  y: number
  /** 0 at the hook, close to 1 at the end of a strand; lights get smaller and dimmer with it. */
  fade: number
  phase: number
}

export interface GarlandString {
  wire: string
  lights: GarlandLight[]
}

export interface GarlandLayout {
  header: GarlandString
  strands: GarlandString[]
  /** The lowest point of the garland, so the drawing can be sized to it. */
  bottom: number
}

/**
 * Hook points for one side margin: multiples of `LIGHT_STEP` from `from` to `to` (both ends included, in that order),
 * at most `MAX_STRANDS`. Callers keep hooks one step away from the window edge and the content. A margin narrower than
 * `MIN_STRAND_MARGIN` gets none.
 */
export function strandHooks({ from, to, margin }: { from: number, to: number, margin: number }) {
  if (margin < MIN_STRAND_MARGIN) return []

  const direction = from <= to ? 1 : -1
  const first = direction > 0 ? Math.ceil(from / LIGHT_STEP) : Math.floor(from / LIGHT_STEP)
  const last = direction > 0 ? Math.floor(to / LIGHT_STEP) : Math.ceil(to / LIGHT_STEP)
  const count = Math.max(0, Math.min(MAX_STRANDS, (last - first) * direction + 1))

  return Array.from({ length: count }, (_, index) => (first + index * direction) * LIGHT_STEP)
}

/** A straight strand from the hook down to `endY`, its lights offset by half a step on every second strand. */
function createStrand({ x, lineY, endY, index }: { x: number, lineY: number, endY: number, index: number }): GarlandString {
  const firstOffset = index % 2 === 0 ? STRAND_LIGHT_STEP / 2 : STRAND_LIGHT_STEP
  const lights: GarlandLight[] = []
  for (let y = lineY + firstOffset; y < endY; y += STRAND_LIGHT_STEP) {
    lights.push({ x, y, fade: (y - lineY) / (endY - lineY), phase: lights.length % FLICKER_PHASES })
  }

  return { wire: `M${x} ${lineY} V${endY}`, lights }
}

/** The straight desktop string across the whole window, lights every step starting half a step from the edge. */
function createHeaderString({ viewportWidth, lineY }: { viewportWidth: number, lineY: number }): GarlandString {
  const count = Math.ceil((viewportWidth - LIGHT_STEP / 2) / LIGHT_STEP)
  const lights = Array.from({ length: count }, (_, index) => ({
    x: LIGHT_STEP / 2 + index * LIGHT_STEP, y: lineY, fade: 0, phase: index % FLICKER_PHASES
  }))

  return { wire: `M0 ${lineY} H${viewportWidth}`, lights }
}

/** The phone string: loops hanging under the header line, lights spread evenly along each loop. */
function createPhoneString({ viewportWidth, lineY }: { viewportWidth: number, lineY: number }): GarlandString {
  const loopWidth = viewportWidth / PHONE_LOOPS
  const lightsPerLoop = Math.max(1, Math.round(loopWidth / PHONE_LIGHT_STEP))
  const curves: string[] = []
  const lights: GarlandLight[] = []

  for (let loop = 0; loop < PHONE_LOOPS; loop++) {
    const start = loop * loopWidth
    curves.push(`Q${start + loopWidth / 2} ${lineY + PHONE_LOOP_DEPTH * 2} ${start + loopWidth} ${lineY}`)
    for (let light = 0; light < lightsPerLoop; light++) {
      const t = (light + 0.5) / lightsPerLoop
      // A quadratic curve with its control point at twice the depth sags exactly `depth` at its middle.
      const y = lineY + 4 * PHONE_LOOP_DEPTH * t * (1 - t)
      lights.push({ x: start + t * loopWidth, y, fade: 0, phase: lights.length % FLICKER_PHASES })
    }
  }

  return { wire: `M0 ${lineY} ${curves.join(' ')}`, lights }
}

/**
 * The garland for one viewport. On phones: a looped string under the header line. On wider screens: a straight
 * string on the header line across the window, and strands in each side margin outside the content
 * (`contentLeft` to `contentRight`), hung on multiples of `LIGHT_STEP` so each sits halfway between two header lights.
 */
export function createGarlandLayout({ viewportWidth, contentLeft, contentRight, lineY }: {
  viewportWidth: number
  contentLeft: number
  contentRight: number
  lineY: number
}): GarlandLayout {
  if (viewportWidth <= PHONE_BREAKPOINT) {
    return { header: createPhoneString({ viewportWidth, lineY }), strands: [], bottom: lineY + PHONE_LOOP_DEPTH * 2 }
  }

  // Both lists start at the window edge, where the slant has its longest strand.
  const leftEnds = strandHooks({ from: LIGHT_STEP, to: contentLeft - LIGHT_STEP, margin: contentLeft })
    .map((x, index) => ({ x, index, endY: lineY + LEFT_CURTAIN.longest - index * LEFT_CURTAIN.step }))
  const rightEnds = strandHooks({ from: viewportWidth - LIGHT_STEP, to: contentRight + LIGHT_STEP, margin: viewportWidth - contentRight })
    .map((x, index) => ({ x, index, endY: lineY + RIGHT_CURTAIN.longest - index * RIGHT_CURTAIN.step }))
  const strandEnds = [...leftEnds, ...rightEnds]
  const strands = strandEnds.map(({ x, index, endY }) => createStrand({ x, lineY, endY, index }))
  const bottom = Math.max(lineY, ...strandEnds.map(({ endY }) => endY))

  return { header: createHeaderString({ viewportWidth, lineY }), strands, bottom }
}
