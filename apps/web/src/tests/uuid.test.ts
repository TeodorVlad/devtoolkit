import {
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  generateUuidV4,
  generateUuidV7,
  generateUuids,
  formatUuid,
  validateUuid,
} from '../tools/uuid/uuid.utils'

import type {
  UuidOptions,
} from '../tools/uuid/uuid.utils'

const options: UuidOptions = {
  version: 'v4',
  uppercase: false,
  hyphens: true,
  braces: false,
}

const sample =
  '550e8400-e29b-41d4-a716-446655440000'

describe('UUID Generator', () => {
  it('generates valid UUID v4 strings', () => {
    expect(generateUuidV4()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    )
  })

  it('generates valid UUID v7 strings', () => {
    expect(generateUuidV7()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    )
  })

  it('embeds the current timestamp in UUID v7', () => {
    const milliseconds = 1700000000123

    const clock = vi.spyOn(Date, 'now')
      .mockReturnValue(milliseconds)

    try {
      const uuid = generateUuidV7()

      const timestamp = Number.parseInt(
        uuid.replace(/-/g, '').slice(0, 12),
        16
      )

      expect(timestamp).toBe(milliseconds)
    } finally {
      clock.mockRestore()
    }
  })

  it('generates requested batch sizes', () => {
    expect(
      generateUuids(10, options)
    ).toHaveLength(10)
  })

  it('supports the maximum batch size', () => {
    expect(
      generateUuids(1000, options)
    ).toHaveLength(1000)
  })

  it('generates UUID v7 batches', () => {
    const uuids = generateUuids(20, {
      ...options,
      version: 'v7',
    })

    expect(
      uuids.every(uuid =>
        validateUuid(uuid).version === 'UUID v7'
      )
    ).toBe(true)
  })

  it('generates valid UUID v4 batches', () => {
    const uuids = generateUuids(100, options)

    expect(
      uuids.every(uuid =>
        validateUuid(uuid).valid
      )
    ).toBe(true)
  })

  it('rejects zero quantity', () => {
    expect(() =>
      generateUuids(0, options)
    ).toThrow()
  })

  it('rejects excessive quantity', () => {
    expect(() =>
      generateUuids(1001, options)
    ).toThrow()
  })

  it('rejects fractional quantity', () => {
    expect(() =>
      generateUuids(1.5, options)
    ).toThrow()
  })

  it('rejects non-finite quantities', () => {
    expect(() =>
      generateUuids(NaN, options)
    ).toThrow()

    expect(() =>
      generateUuids(Infinity, options)
    ).toThrow()
  })

  it('preserves default UUID formatting', () => {
    expect(
      formatUuid(sample, options)
    ).toBe(sample)
  })

  it('supports uppercase formatting', () => {
    expect(
      formatUuid(sample, {
        ...options,
        uppercase: true,
      })
    ).toBe(sample.toUpperCase())
  })

  it('supports compact formatting', () => {
    expect(
      formatUuid(sample, {
        ...options,
        hyphens: false,
      })
    ).toBe(
      '550e8400e29b41d4a716446655440000'
    )
  })

  it('supports braces', () => {
    expect(
      formatUuid(sample, {
        ...options,
        braces: true,
      })
    ).toBe(`{${sample}}`)
  })

  it('combines formatting options', () => {
    expect(
      formatUuid(sample, {
        ...options,
        uppercase: true,
        hyphens: false,
        braces: true,
      })
    ).toBe(
      '{550E8400E29B41D4A716446655440000}'
    )
  })

  it('validates canonical UUID strings', () => {
    expect(validateUuid(sample)).toEqual({
      valid: true,
      version: 'UUID v4',
      variant: 'RFC 9562',
      normalized: sample,
      timestamp: null,
    })
  })

  it('normalizes uppercase UUID strings', () => {
    expect(
      validateUuid(sample.toUpperCase()).normalized
    ).toBe(sample)
  })

  it('normalizes compact UUID strings', () => {
    expect(
      validateUuid(
        sample.replace(/-/g, '')
      ).normalized
    ).toBe(sample)
  })

  it('normalizes UUID strings with braces', () => {
    expect(
      validateUuid(`{${sample}}`).normalized
    ).toBe(sample)
  })

  it('trims surrounding whitespace', () => {
    expect(
      validateUuid(`  ${sample}  `).valid
    ).toBe(true)
  })

  it('rejects malformed UUID strings', () => {
    expect(validateUuid('invalid').valid).toBe(false)
    expect(validateUuid('').valid).toBe(false)
  })

  it('rejects unsupported version bits', () => {
    expect(
      validateUuid(
        '550e8400-e29b-91d4-a716-446655440000'
      ).valid
    ).toBe(false)
  })

  it('rejects unsupported variant bits', () => {
    expect(
      validateUuid(
        '550e8400-e29b-41d4-0716-446655440000'
      ).valid
    ).toBe(false)
  })

  it('recognizes the Nil UUID', () => {
    const result = validateUuid(
      '00000000-0000-0000-0000-000000000000'
    )

    expect(result.valid).toBe(true)
    expect(result.version).toBe('Nil UUID')
    expect(result.variant).toBe('Special value')
  })

  it('recognizes the Max UUID', () => {
    const result = validateUuid(
      'ffffffff-ffff-ffff-ffff-ffffffffffff'
    )

    expect(result.valid).toBe(true)
    expect(result.version).toBe('Max UUID')
    expect(result.variant).toBe('Special value')
  })

  it('extracts UUID v7 timestamps', () => {
    const clock = vi.spyOn(Date, 'now')
      .mockReturnValue(1700000000123)

    try {
      const result = validateUuid(generateUuidV7())

      expect(result.valid).toBe(true)
      expect(result.version).toBe('UUID v7')
      expect(result.timestamp).toBe(
        '2023-11-14T22:13:20.123Z'
      )
    } finally {
      clock.mockRestore()
    }
  })
})
