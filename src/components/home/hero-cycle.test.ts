import { describe, expect, test } from 'bun:test'
import { SWITCH, decorStrength, toneFactor, turnProgress } from './hero-cycle'

const channel = (value: number) => {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]: Array<number>) =>
  0.2126 * channel(r ?? 0) + 0.7152 * channel(g ?? 0) + 0.0722 * channel(b ?? 0)
const contrast = (a: Array<number>, b: Array<number>) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05)
}
const ORANGE = [247, 150, 29]
const INK = [5, 7, 8]
const WHITE = [255, 255, 255]
const mix = (a: Array<number>, b: Array<number>, t: number) =>
  a.map((v, i) => v + ((b[i] ?? 0) - v) * t)

describe('hero colour cycle', () => {
  test('the text, accents and background all move together, with no jumps between frames', () => {
    const FG_DARK = WHITE
    const FG_LIGHT = INK
    const colours = (t: number) => {
      const m = turnProgress(t)
      const tone = toneFactor(m)
      return [...mix(INK, ORANGE, m), ...mix(FG_DARK, FG_LIGHT, tone), ...mix(ORANGE, INK, tone)]
    }
    let biggest = 0
    let last = colours(0)
    for (let t = 0.016; t < 40; t += 0.016) {
      const now = colours(t)
      now.forEach((v, i) => {
        biggest = Math.max(biggest, Math.abs(v - (last[i] ?? 0)))
      })
      last = now
    }
    // A channel moves at most 12 of 255 per 16 ms frame (the old skip jumped 100+)
    expect(biggest).toBeLessThan(12)
  })

  test('the tone factor is continuous, monotonic in the mix and covers 0 to 1', () => {
    expect(toneFactor(0)).toBe(0)
    expect(toneFactor(1)).toBe(1)
    let last = 0
    for (let m = 0; m <= 1; m += 0.001) {
      const tone = toneFactor(m)
      expect(tone).toBeGreaterThanOrEqual(last)
      expect(tone - last).toBeLessThan(0.01)
      last = tone
    }
  })

  test('the text is fully readable on plain black and on plain orange', () => {
    expect(contrast(WHITE, mix(INK, ORANGE, 0))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(INK, mix(INK, ORANGE, 1))).toBeGreaterThanOrEqual(4.5)
  })

  test('both main button layers keep 4.5:1, so the sweep never shows an unreadable label', () => {
    expect(contrast(INK, ORANGE)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(WHITE, INK)).toBeGreaterThanOrEqual(4.5)
  })

  test('the button sweep glides with no jumps', () => {
    let biggest = 0
    let last = turnProgress(0)
    for (let t = 0.005; t < 40; t += 0.005) {
      const now = turnProgress(t)
      biggest = Math.max(biggest, Math.abs(now - last))
      last = now
    }
    // At most 0.3% of the button per 5 ms (60 fps moves 3.3x that: ~1% per frame)
    expect(biggest).toBeLessThan(0.004)
  })

  test('starts black and reaches full orange', () => {
    expect(turnProgress(0)).toBe(0)
    let max = 0
    for (let t = 0; t < 20; t += 0.1) max = Math.max(max, turnProgress(t))
    expect(max).toBe(1)
  })

  test('the waves and glow are gone at the switch and full on plain colours', () => {
    expect(decorStrength(SWITCH)).toBe(0)
    expect(decorStrength(0)).toBe(1)
    expect(decorStrength(1)).toBe(1)
  })
})
