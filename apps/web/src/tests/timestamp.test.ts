import {
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  convertTimestamp,
  convertDate,
  createTimestampResult,
  formatRelativeTime,
  getCurrentTimestamp,
  getDateInputValue,
} from '../tools/timestamp/timestamp.utils'

describe('Timestamp Converter', () => {
  it('converts the Unix epoch', () => {
    const result = convertTimestamp('0', 'seconds')

    expect(result.seconds).toBe('0')
    expect(result.milliseconds).toBe('0')
    expect(result.microseconds).toBe('0')
    expect(result.nanoseconds).toBe('0')

    expect(result.iso).toBe(
      '1970-01-01T00:00:00.000000000Z'
    )
  })

  it('converts seconds into all supported units', () => {
    const result = convertTimestamp('1', 'seconds')

    expect(result.seconds).toBe('1')
    expect(result.milliseconds).toBe('1000')
    expect(result.microseconds).toBe('1000000')
    expect(result.nanoseconds).toBe('1000000000')
  })

  it('converts milliseconds', () => {
    const result = convertTimestamp(
      '1500',
      'milliseconds'
    )

    expect(result.seconds).toBe('1.5')
    expect(result.nanoseconds).toBe('1500000000')
  })

  it('converts microseconds', () => {
    const result = convertTimestamp(
      '1500000',
      'microseconds'
    )

    expect(result.seconds).toBe('1.5')
    expect(result.milliseconds).toBe('1500')
  })

  it('converts nanoseconds', () => {
    const result = convertTimestamp(
      '1500000000',
      'nanoseconds'
    )

    expect(result.seconds).toBe('1.5')
    expect(result.milliseconds).toBe('1500')
  })

  it('preserves nanosecond precision', () => {
    const result = convertTimestamp(
      '1700000000.123456789',
      'seconds'
    )

    expect(result.nanoseconds).toBe(
      '1700000000123456789'
    )

    expect(result.iso).toBe(
      '2023-11-14T22:13:20.123456789Z'
    )
  })

  it('supports fractional milliseconds', () => {
    const result = convertTimestamp(
      '1.123456',
      'milliseconds'
    )

    expect(result.nanoseconds).toBe('1123456')
  })

  it('supports fractional microseconds', () => {
    const result = convertTimestamp(
      '1.123',
      'microseconds'
    )

    expect(result.nanoseconds).toBe('1123')
  })

  it('supports negative timestamps', () => {
    const result = convertTimestamp('-1', 'seconds')

    expect(result.iso).toBe(
      '1969-12-31T23:59:59.000000000Z'
    )
  })

  it('supports negative fractional timestamps', () => {
    const result = convertTimestamp(
      '-0.5',
      'seconds'
    )

    expect(result.seconds).toBe('-0.5')
    expect(result.milliseconds).toBe('-500')

    expect(result.iso).toBe(
      '1969-12-31T23:59:59.500000000Z'
    )
  })

  it('handles negative single nanoseconds', () => {
    const result = createTimestampResult(-1n)

    expect(result.seconds).toBe('-0.000000001')

    expect(result.iso).toBe(
      '1969-12-31T23:59:59.999999999Z'
    )
  })

  it('handles positive single nanoseconds', () => {
    const result = createTimestampResult(1n)

    expect(result.seconds).toBe('0.000000001')

    expect(result.iso).toBe(
      '1970-01-01T00:00:00.000000001Z'
    )
  })

  it('normalizes trailing decimal zeros', () => {
    expect(
      convertTimestamp(
        '1.500000000',
        'seconds'
      ).seconds
    ).toBe('1.5')
  })

  it('accepts explicit positive signs', () => {
    expect(
      convertTimestamp('+123', 'seconds').seconds
    ).toBe('123')
  })

  it('trims surrounding whitespace', () => {
    expect(
      convertTimestamp(' 123 ', 'seconds').seconds
    ).toBe('123')
  })

  it('rejects invalid numeric input', () => {
    for (const value of [
      '',
      'abc',
      'NaN',
      'Infinity',
      '1e9',
      '1.2.3',
    ]) {
      expect(() =>
        convertTimestamp(value, 'seconds')
      ).toThrow()
    }
  })

  it('rejects excessive fractional precision', () => {
    expect(() =>
      convertTimestamp(
        '1.1234567890',
        'seconds'
      )
    ).toThrow(
      'Timestamp precision exceeds nanoseconds.'
    )
  })

  it('rejects fractional nanoseconds', () => {
    expect(() =>
      convertTimestamp('1.5', 'nanoseconds')
    ).toThrow()
  })

  it('rejects excessively long timestamps', () => {
    expect(() =>
      convertTimestamp(
        '9'.repeat(101),
        'seconds'
      )
    ).toThrow('Timestamp is too long.')
  })

  it('rejects dates outside the supported range', () => {
    expect(() =>
      createTimestampResult(10n ** 30n)
    ).toThrow(
      'Timestamp is outside the supported date range.'
    )
  })

  it('converts UTC dates into Unix timestamps', () => {
    const result = convertDate(
      '2023-11-14T22:13:20',
      'utc'
    )

    expect(result.seconds).toBe('1700000000')
  })

  it('converts local dates consistently', () => {
    const input = '2024-01-15T12:30:45'
    const expected = new Date(input).getTime()

    const result = convertDate(input, 'local')

    expect(result.milliseconds).toBe(
      String(expected)
    )
  })

  it('rejects empty date inputs', () => {
    expect(() =>
      convertDate('', 'utc')
    ).toThrow()
  })

  it('rejects invalid date inputs', () => {
    expect(() =>
      convertDate('invalid', 'local')
    ).toThrow()
  })

  it('formats UTC date input values', () => {
    const date = new Date(
      '2024-01-02T03:04:05.000Z'
    )

    expect(
      getDateInputValue(date, 'utc')
    ).toBe('2024-01-02T03:04:05')
  })

  it('formats local date input values', () => {
    const date = new Date(
      2024,
      0,
      2,
      3,
      4,
      5
    )

    expect(
      getDateInputValue(date, 'local')
    ).toBe('2024-01-02T03:04:05')
  })

  it('returns current timestamps in every unit', () => {
    const clock = vi.spyOn(Date, 'now')
      .mockReturnValue(1700000000123)

    try {
      expect(
        getCurrentTimestamp('seconds')
      ).toBe('1700000000.123')

      expect(
        getCurrentTimestamp('milliseconds')
      ).toBe('1700000000123')

      expect(
        getCurrentTimestamp('microseconds')
      ).toBe('1700000000123000')

      expect(
        getCurrentTimestamp('nanoseconds')
      ).toBe('1700000000123000000')
    } finally {
      clock.mockRestore()
    }
  })

  it('formats relative time consistently', () => {
    const now = 1700000000000

    const clock = vi.spyOn(Date, 'now')
      .mockReturnValue(now)

    try {
      expect(formatRelativeTime(now)).toBe('now')

      expect(
        formatRelativeTime(now + 60000)
      ).toBe('in 1 minute')

      expect(
        formatRelativeTime(now - 60000)
      ).toBe('1 minute ago')

      expect(
        formatRelativeTime(now + 7200000)
      ).toBe('in 2 hours')

      expect(
        formatRelativeTime(now - 10000)
      ).toBe('10 seconds ago')

      expect(
        formatRelativeTime(now + 86400000)
      ).toBe('tomorrow')
    } finally {
      clock.mockRestore()
    }
  })

  it('returns UTC and timezone metadata', () => {
    const result = convertTimestamp('0', 'seconds')

    expect(result.utc).toBe(
      'Thu, 01 Jan 1970 00:00:00 GMT'
    )

    expect(result.timezone).toBeTruthy()
    expect(result.local).toBeTruthy()
    expect(result.relative).toBeTruthy()
  })
})
