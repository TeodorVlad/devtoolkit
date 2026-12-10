export interface RGB {
  r: number
  g: number
  b: number
}

export interface HSL {
  h: number
  s: number
  l: number
}

export interface HSV {
  h: number
  s: number
  v: number
}

export interface CMYK {
  c: number
  m: number
  y: number
  k: number
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl'

export interface ColorResult {
  hex: string
  rgb: string
  hsl: string
  hsv: string
  cmyk: string
  rgbValues: RGB
  hslValues: HSL
  luminance: number
  contrastWhite: number
  contrastBlack: number
  textColor: string
}

function clamp(
  value: number,
  min: number,
  max: number
): number {
  return Math.min(max, Math.max(min, value))
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

export function hexToRgb(input: string): RGB {
  let hex = input.trim().replace(/^#/, '')

  if (/^[0-9a-f]{3}$/i.test(hex)) {
    hex = hex
      .split('')
      .map(character => character.repeat(2))
      .join('')
  }

  if (!/^[0-9a-f]{6}$/i.test(hex)) {
    throw new Error(
      'Enter a valid 3-digit or 6-digit HEX color.'
    )
  }

  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  }
}

export function rgbToHex(rgb: RGB): string {
  return '#' + [rgb.r, rgb.g, rgb.b]
    .map(value =>
      Math.round(clamp(value, 0, 255))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
    .toUpperCase()
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min

  let h = 0
  let s = 0

  const l = (max + min) / 2

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1))

    switch (max) {
      case r:
        h = ((g - b) / delta) % 6
        break
      case g:
        h = (b - r) / delta + 2
        break
      default:
        h = (r - g) / delta + 4
    }

    h *= 60

    if (h < 0) h += 360
  }

  return {
    h: round(h),
    s: round(s * 100),
    l: round(l * 100),
  }
}

export function hslToRgb(hsl: HSL): RGB {
  const h = ((hsl.h % 360) + 360) % 360
  const s = hsl.s / 100
  const l = hsl.l / 100

  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs((h / 60) % 2 - 1))
  const m = l - c / 2

  let r = 0
  let g = 0
  let b = 0

  if (h < 60) {
    r = c
    g = x
  } else if (h < 120) {
    r = x
    g = c
  } else if (h < 180) {
    g = c
    b = x
  } else if (h < 240) {
    g = x
    b = c
  } else if (h < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  }
}

export function rgbToHsv(rgb: RGB): HSV {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min

  let h = 0

  if (delta !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / delta) % 6
        break
      case g:
        h = (b - r) / delta + 2
        break
      default:
        h = (r - g) / delta + 4
    }

    h *= 60

    if (h < 0) h += 360
  }

  return {
    h: round(h),
    s: round(max === 0 ? 0 : delta / max * 100),
    v: round(max * 100),
  }
}

export function rgbToCmyk(rgb: RGB): CMYK {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const k = 1 - Math.max(r, g, b)

  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 }
  }

  return {
    c: round((1 - r - k) / (1 - k) * 100),
    m: round((1 - g - k) / (1 - k) * 100),
    y: round((1 - b - k) / (1 - k) * 100),
    k: round(k * 100),
  }
}

export function getLuminance(rgb: RGB): number {
  const [r, g, b] = [rgb.r, rgb.g, rgb.b]
    .map(value => {
      const channel = value / 255

      return channel <= 0.04045
        ? channel / 12.92
        : Math.pow(
            (channel + 0.055) / 1.055,
            2.4
          )
    })

  return (
    0.2126 * r +
    0.7152 * g +
    0.0722 * b
  )
}

export function getContrastRatio(
  first: RGB,
  second: RGB
): number {
  const a = getLuminance(first)
  const b = getLuminance(second)

  return (
    (Math.max(a, b) + 0.05) /
    (Math.min(a, b) + 0.05)
  )
}

export function parseColor(
  input: string,
  format: ColorFormat
): RGB {
  if (format === 'hex') {
    return hexToRgb(input)
  }

  const value = input.trim()

  const number = '[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)'

  const rgbPattern = new RegExp(
    `^(${number})\\s*,\\s*(${number})\\s*,\\s*(${number})$`
  )

  const hslPattern = new RegExp(
    `^(${number})\\s*,\\s*(${number})%?\\s*,\\s*(${number})%?$`
  )

  const wrapper =
    format === 'rgb'
      ? /^rgb\((.*)\)$/i
      : /^hsl\((.*)\)$/i

  const wrapped = value.match(wrapper)
  const clean = wrapped ? wrapped[1].trim() : value

  const match = clean.match(
    format === 'rgb' ? rgbPattern : hslPattern
  )

  if (!match) {
    throw new Error(
      'Enter three valid comma-separated color values.'
    )
  }

  const values = match.slice(1).map(Number)

  if (!values.every(Number.isFinite)) {
    throw new Error('Invalid numeric color values.')
  }

  const [a, b, c] = values

  if (format === 'rgb') {
    if (values.some(value => value < 0 || value > 255)) {
      throw new Error(
        'RGB values must be between 0 and 255.'
      )
    }

    return {
      r: Math.round(a),
      g: Math.round(b),
      b: Math.round(c),
    }
  }

  if (
    a < 0 || a > 360 ||
    b < 0 || b > 100 ||
    c < 0 || c > 100
  ) {
    throw new Error(
      'Hue must be 0-360. Saturation and lightness must be 0-100.'
    )
  }

  return hslToRgb({ h: a, s: b, l: c })
}

export function convertColor(
  input: string,
  format: ColorFormat
): ColorResult {
  const rgb = parseColor(input, format)
  const hsl = rgbToHsl(rgb)
  const hsv = rgbToHsv(rgb)
  const cmyk = rgbToCmyk(rgb)

  const contrastWhite = getContrastRatio(
    rgb,
    { r: 255, g: 255, b: 255 }
  )

  const contrastBlack = getContrastRatio(
    rgb,
    { r: 0, g: 0, b: 0 }
  )

  return {
    hex: rgbToHex(rgb),
    rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    hsv: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`,
    cmyk: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
    rgbValues: rgb,
    hslValues: hsl,
    luminance: getLuminance(rgb),
    contrastWhite,
    contrastBlack,
    textColor:
      contrastWhite > contrastBlack
        ? '#FFFFFF'
        : '#000000',
  }
}

export function generatePalette(
  hsl: HSL,
  type:
    | 'complementary'
    | 'analogous'
    | 'triadic'
    | 'monochromatic'
): string[] {
  const create = (
    hue: number,
    saturation = hsl.s,
    lightness = hsl.l
  ) =>
    rgbToHex(
      hslToRgb({
        h: hue,
        s: clamp(saturation, 0, 100),
        l: clamp(lightness, 0, 100),
      })
    )

  switch (type) {
    case 'complementary':
      return [
        create(hsl.h),
        create(hsl.h + 180),
      ]

    case 'analogous':
      return [
        create(hsl.h - 60),
        create(hsl.h - 30),
        create(hsl.h),
        create(hsl.h + 30),
        create(hsl.h + 60),
      ]

    case 'triadic':
      return [
        create(hsl.h),
        create(hsl.h + 120),
        create(hsl.h + 240),
      ]

    case 'monochromatic':
      return [15, 30, 50, 70, 85].map(
        lightness =>
          create(hsl.h, hsl.s, lightness)
      )
  }
}

export function generateShades(
  hsl: HSL
): string[] {
  return Array.from({ length: 10 }, (_, index) =>
    rgbToHex(
      hslToRgb({
        h: hsl.h,
        s: hsl.s,
        l: 95 - index * 10,
      })
    )
  )
}

export function randomColor(): string {
  const bytes = crypto.getRandomValues(
    new Uint8Array(3)
  )

  return rgbToHex({
    r: bytes[0],
    g: bytes[1],
    b: bytes[2],
  })
}

export function downloadColorPalette(
  colors: string[]
): void {
  const content = [
    ':root {',
    ...colors.map(
      (color, index) =>
        `  --color-${index + 1}: ${color};`
    ),
    '}',
  ].join('\n')

  const blob = new Blob([content], {
    type: 'text/css;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'devtoolkit-palette.css'

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
