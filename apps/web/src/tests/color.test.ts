import { describe, expect, it } from 'vitest'

import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  rgbToHsv,
  rgbToCmyk,
  getLuminance,
  getContrastRatio,
  convertColor,
  generatePalette,
  generateShades,
  randomColor,
} from '../tools/color/color.utils'

describe('Color Converter', () => {
  it('converts HEX to RGB', () => {
    expect(hexToRgb('#FF0000')).toEqual({
      r: 255,
      g: 0,
      b: 0,
    })
  })

  it('supports short HEX values', () => {
    expect(hexToRgb('#FFF')).toEqual({
      r: 255,
      g: 255,
      b: 255,
    })
  })

  it('rejects invalid HEX values', () => {
    expect(() => hexToRgb('#XYZ')).toThrow()
  })

  it('converts RGB to HEX', () => {
    expect(
      rgbToHex({ r: 0, g: 255, b: 0 })
    ).toBe('#00FF00')
  })

  it('converts RGB to HSL', () => {
    expect(
      rgbToHsl({ r: 255, g: 0, b: 0 })
    ).toEqual({
      h: 0,
      s: 100,
      l: 50,
    })
  })

  it('converts HSL to RGB', () => {
    expect(
      hslToRgb({ h: 240, s: 100, l: 50 })
    ).toEqual({
      r: 0,
      g: 0,
      b: 255,
    })
  })

  it('converts RGB to HSV', () => {
    expect(
      rgbToHsv({ r: 255, g: 0, b: 0 })
    ).toEqual({
      h: 0,
      s: 100,
      v: 100,
    })
  })

  it('handles black CMYK conversion', () => {
    expect(
      rgbToCmyk({ r: 0, g: 0, b: 0 })
    ).toEqual({
      c: 0,
      m: 0,
      y: 0,
      k: 100,
    })
  })

  it('calculates black luminance', () => {
    expect(
      getLuminance({ r: 0, g: 0, b: 0 })
    ).toBe(0)
  })

  it('calculates white luminance', () => {
    expect(
      getLuminance({ r: 255, g: 255, b: 255 })
    ).toBeCloseTo(1)
  })

  it('calculates maximum contrast ratio', () => {
    expect(
      getContrastRatio(
        { r: 0, g: 0, b: 0 },
        { r: 255, g: 255, b: 255 }
      )
    ).toBeCloseTo(21)
  })

  it('calculates identical color contrast', () => {
    const color = { r: 50, g: 100, b: 150 }

    expect(
      getContrastRatio(color, color)
    ).toBe(1)
  })

  it('converts RGB input', () => {
    expect(
      convertColor('rgb(255, 0, 0)', 'rgb').hex
    ).toBe('#FF0000')
  })

  it('converts HSL input', () => {
    expect(
      convertColor('hsl(120, 100%, 50%)', 'hsl').hex
    ).toBe('#00FF00')
  })

  it('rejects out-of-range RGB values', () => {
    expect(() =>
      convertColor('256, 0, 0', 'rgb')
    ).toThrow()
  })

  it('generates complementary colors', () => {
    expect(
      generatePalette(
        { h: 0, s: 100, l: 50 },
        'complementary'
      )
    ).toEqual(['#FF0000', '#00FFFF'])
  })

  it('generates triadic colors', () => {
    expect(
      generatePalette(
        { h: 0, s: 100, l: 50 },
        'triadic'
      )
    ).toHaveLength(3)
  })

  it('generates ten shades', () => {
    expect(
      generateShades({
        h: 250,
        s: 80,
        l: 50,
      })
    ).toHaveLength(10)
  })

  it('generates a valid random HEX color', () => {
    expect(randomColor()).toMatch(
      /^#[0-9A-F]{6}$/
    )
  })
})
