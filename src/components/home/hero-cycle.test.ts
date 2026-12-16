import { describe, expect, test } from 'bun:test'
import { SWITCH, buttonColours, colourMix, decorStrength } from './hero-cycle'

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
  test('the text keeps 4.5:1 on the plain background at every frame of the cycle', () => {
    for (let t = 0; t < 40; t += 0.005) {
      const m = colourMix(t)
      const background = mix(INK, ORANGE, m)
      const text = m >= SWITCH ? INK : WHITE
      expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5)
    }
  })

  test('the main button label keeps 4.5:1 on the button at every frame of the cycle', () => {
    let worst = Infinity
    for (let t = 0; t < 40; t += 0.005) {
      const { background, label } = buttonColours(colourMix(t))
      worst = Math.min(worst, contrast(label === 'ink' ? INK : WHITE, background))
    }
    expect(worst).toBeGreaterThanOrEqual(4.5)
  })

  test('the main button is orange on the black hero and black on the orange one', () => {
    expect(buttonColours(0)).toEqual({ background: ORANGE, label: 'ink' })
    expect(buttonColours(1)).toEqual({ background: INK, label: 'paper' })
  })

  test('starts black and reaches full orange', () => {
    expect(colourMix(0)).toBe(0)
    let max = 0
    for (let t = 0; t < 20; t += 0.1) max = Math.max(max, colourMix(t))
    expect(max).toBe(1)
  })

  test('the waves and glow are gone at the switch and full on plain colours', () => {
    expect(decorStrength(SWITCH)).toBe(0)
    expect(decorStrength(0)).toBe(1)
    expect(decorStrength(1)).toBe(1)
  })
})
