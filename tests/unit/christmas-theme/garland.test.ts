import { describe, expect, it } from 'vitest'
import { LIGHT_STEP, MAX_STRANDS, createGarlandLayout, strandHooks } from '../../../shared/christmas-theme/garland'

/** The owner's 1920 px window minus the scrollbar: sidebar from 446 px, main column to 1458 px, header line at 77.5. */
const WIDE = { viewportWidth: 1904, contentLeft: 446, contentRight: 1458, lineY: 77.5 }
/** The 1440 px design frame: 182 px margins. */
const LAPTOP = { viewportWidth: 1440, contentLeft: 182, contentRight: 1258, lineY: 77.5 }

/** True when `x` sits halfway between two header lights (they are at 22, 66, 110, ...). */
function isBetweenHeaderLights(x: number) {
  return x % LIGHT_STEP === 0
}

describe('garland hooks', () => {
  it('keeps hooks one step from the window edge and the content, outer hooks first', () => {
    expect(strandHooks({ from: 44, to: 182 - 44, margin: 182 })).toEqual([44, 88, 132])
    expect(strandHooks({ from: 1440 - 44, to: 1258 + 44, margin: 182 })).toEqual([1364, 1320])
  })

  it('gives a narrow margin no strands and a wide one at most nine', () => {
    expect(strandHooks({ from: 44, to: 119 - 44, margin: 119 })).toEqual([])
    expect(strandHooks({ from: 44, to: 2000, margin: 2044 })).toHaveLength(MAX_STRANDS)
  })
})

describe('desktop garland', () => {
  const layout = createGarlandLayout(WIDE)

  it('puts a light every step on the header line across the whole window', () => {
    const xs = layout.header.lights.map(light => light.x)
    expect(xs.slice(0, 3)).toEqual([22, 66, 110])
    expect(Math.max(...xs)).toBeLessThan(WIDE.viewportWidth)
    expect(layout.header.lights.every(light => light.y === WIDE.lineY)).toBe(true)
    expect(layout.header.wire).toBe('M0 77.5 H1904')
  })

  it('hangs strands only in the margins, each halfway between two header lights', () => {
    const hooks = layout.strands.map(strand => strand.lights[0]?.x ?? Number.NaN)
    expect(hooks.filter(x => x < WIDE.contentLeft)).toEqual([44, 88, 132, 176, 220, 264, 308, 352, 396])
    expect(hooks.filter(x => x > WIDE.contentRight)).toEqual([1848, 1804, 1760, 1716, 1672, 1628, 1584, 1540])
    expect(hooks.every(isBetweenHeaderLights)).toBe(true)
  })

  it('ends the strands on one slant, longest at the window edge, with fading lights', () => {
    const leftEnds = layout.strands.slice(0, 9).map(strand => Number(strand.wire.split('V')[1]))
    expect(leftEnds).toEqual([...leftEnds].sort((a, b) => b - a))
    expect(new Set(leftEnds).size).toBe(leftEnds.length)

    const fades = layout.strands[0]?.lights.map(light => light.fade) ?? []
    expect(fades).toEqual([...fades].sort((a, b) => a - b))
    expect(Math.max(...fades)).toBeLessThan(1)
    expect(layout.bottom).toBe(Math.max(...leftEnds))
  })

  it('fits three strands into each margin of the 1440 px frame and none below 120 px', () => {
    expect(createGarlandLayout(LAPTOP).strands).toHaveLength(5)
    expect(createGarlandLayout({ viewportWidth: 1133, contentLeft: 59, contentRight: 1074, lineY: 77.5 }).strands).toEqual([])
  })
})

describe('phone garland', () => {
  const layout = createGarlandLayout({ viewportWidth: 402, contentLeft: 0, contentRight: 402, lineY: 57.5 })

  it('draws one looped string under the header line and no strands', () => {
    expect(layout.strands).toEqual([])
    expect(layout.header.wire.match(/Q/g)).toHaveLength(3)
  })

  it('keeps the loops inside the width and shallower than the space above the page heading', () => {
    for (const light of layout.header.lights) {
      expect(light.x).toBeGreaterThan(0)
      expect(light.x).toBeLessThan(402)
      expect(light.y - 57.5).toBeLessThan(32)
    }
  })
})
