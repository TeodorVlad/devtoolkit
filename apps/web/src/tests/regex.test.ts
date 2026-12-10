import { describe, expect, it } from 'vitest'

import {
  testRegex,
} from '../tools/regex/regex.utils'

describe('Regex Tester', () => {
  it('finds a single match', () => {
    const result = testRegex('hello', '', 'hello world')

    expect(result.success).toBe(true)
    expect(result.matches).toHaveLength(1)
    expect(result.matches[0].value).toBe('hello')
  })

  it('finds all global matches', () => {
    const result = testRegex('\\d+', 'g', '12 34 56')

    expect(
      result.matches.map(match => match.value)
    ).toEqual(['12', '34', '56'])
  })

  it('returns only the first non-global match', () => {
    const result = testRegex('a', '', 'aaa')

    expect(result.matches).toHaveLength(1)
  })

  it('returns correct match positions', () => {
    const result = testRegex('world', '', 'hello world')

    expect(result.matches[0].index).toBe(6)
    expect(result.matches[0].end).toBe(11)
  })

  it('supports case-insensitive matching', () => {
    const result = testRegex('hello', 'i', 'HELLO')

    expect(result.matches[0].value).toBe('HELLO')
  })

  it('supports multiline matching', () => {
    const result = testRegex('^a', 'gm', 'abc\nabc')

    expect(result.matches).toHaveLength(2)
  })

  it('supports dotAll matching', () => {
    const result = testRegex('a.b', 's', 'a\nb')

    expect(result.matches[0].value).toBe('a\nb')
  })

  it('supports sticky matching', () => {
    const result = testRegex('\\d', 'y', '12x34')

    expect(
      result.matches.map(match => match.value)
    ).toEqual(['1', '2'])
  })

  it('returns capture groups', () => {
    const result = testRegex(
      '(\\w+)@(\\w+)',
      '',
      'hello@example'
    )

    expect(result.matches[0].groups).toEqual([
      'hello',
      'example',
    ])
  })

  it('returns named capture groups', () => {
    const result = testRegex(
      '(?<name>\\w+)',
      '',
      'hello'
    )

    expect(
      result.matches[0].namedGroups
    ).toEqual({
      name: 'hello',
    })
  })

  it('represents unmatched groups as null', () => {
    const result = testRegex('(a)?b', '', 'b')

    expect(result.matches[0].groups).toEqual([null])
  })

  it('represents unmatched named groups as null', () => {
    const result = testRegex(
      '(?<letter>a)?b',
      '',
      'b'
    )

    expect(
      result.matches[0].namedGroups
    ).toEqual({
      letter: null,
    })
  })

  it('handles expressions without matches', () => {
    const result = testRegex('xyz', 'g', 'hello')

    expect(result.success).toBe(true)
    expect(result.matches).toEqual([])
    expect(result.truncated).toBe(false)
  })

  it('rejects invalid regular expressions', () => {
    const result = testRegex('[', '', 'hello')

    expect(result.success).toBe(false)
    expect(result.matches).toEqual([])
    expect(result.error).toBeTruthy()
  })

  it('rejects invalid flags', () => {
    expect(
      testRegex('a', 'z', 'a').success
    ).toBe(false)
  })

  it('rejects duplicate flags', () => {
    expect(
      testRegex('a', 'gg', 'a').success
    ).toBe(false)
  })

  it('handles zero-length global matches', () => {
    const result = testRegex('', 'g', 'abc')

    expect(result.matches).toHaveLength(4)

    expect(
      result.matches.map(match => match.index)
    ).toEqual([0, 1, 2, 3])
  })

  it('handles zero-length Unicode matches', () => {
    const result = testRegex('', 'gu', '\u{1F600}')

    expect(
      result.matches.map(match => match.index)
    ).toEqual([0, 2])
  })

  it('handles empty input', () => {
    const result = testRegex('a', 'g', '')

    expect(result.success).toBe(true)
    expect(result.matches).toHaveLength(0)
  })

  it('limits results to 1000 matches', () => {
    const result = testRegex(
      'a',
      'g',
      'a'.repeat(1001)
    )

    expect(result.matches).toHaveLength(1000)
    expect(result.truncated).toBe(true)
  })

  it('does not truncate exactly 1000 matches', () => {
    const result = testRegex(
      'a',
      'g',
      'a'.repeat(1000)
    )

    expect(result.matches).toHaveLength(1000)
    expect(result.truncated).toBe(false)
  })
})
