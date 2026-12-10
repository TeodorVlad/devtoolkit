import { describe, expect, it } from 'vitest'

import {
  compareTexts,
  createSideBySide,
  formatDiff,
  getTextStats,
} from '../tools/diff/diff.utils'

const options = {
  ignoreCase: false,
  ignoreWhitespace: false,
  ignoreEmptyLines: false,
}

describe('Text Diff', () => {
  it('detects identical texts', () => {
    const result = compareTexts(
      'hello',
      'hello',
      options
    )

    expect(result.identical).toBe(true)
    expect(result.similarity).toBe(100)
  })

  it('detects added lines', () => {
    const result = compareTexts(
      'hello',
      'hello\nworld',
      options
    )

    expect(result.added).toBe(1)
    expect(result.removed).toBe(0)
  })

  it('detects removed lines', () => {
    const result = compareTexts(
      'hello\nworld',
      'hello',
      options
    )

    expect(result.removed).toBe(1)
    expect(result.added).toBe(0)
  })

  it('detects modified lines', () => {
    const result = compareTexts(
      'hello',
      'world',
      options
    )

    expect(result.added).toBe(1)
    expect(result.removed).toBe(1)
    expect(result.similarity).toBe(0)
  })

  it('handles empty inputs', () => {
    const result = compareTexts('', '', options)

    expect(result.identical).toBe(true)
    expect(result.similarity).toBe(100)
  })

  it('ignores case when requested', () => {
    const result = compareTexts(
      'HELLO',
      'hello',
      {
        ...options,
        ignoreCase: true,
      }
    )

    expect(result.identical).toBe(true)
  })

  it('ignores whitespace when requested', () => {
    const result = compareTexts(
      '  hello   world  ',
      'hello world',
      {
        ...options,
        ignoreWhitespace: true,
      }
    )

    expect(result.identical).toBe(true)
  })

  it('ignores empty lines when requested', () => {
    const result = compareTexts(
      'hello\n\nworld',
      'hello\nworld',
      {
        ...options,
        ignoreEmptyLines: true,
      }
    )

    expect(result.identical).toBe(true)
  })

  it('normalizes Windows line endings', () => {
    expect(
      compareTexts(
        'a\r\nb',
        'a\nb',
        options
      ).identical
    ).toBe(true)
  })

  it('calculates line similarity', () => {
    const result = compareTexts(
      'a\nb',
      'a\nc',
      options
    )

    expect(result.similarity).toBe(50)
  })

  it('creates side-by-side rows', () => {
    const result = compareTexts(
      'old',
      'new',
      options
    )

    const rows = createSideBySide(result.lines)

    expect(rows).toHaveLength(1)
    expect(rows[0].left?.type).toBe('removed')
    expect(rows[0].right?.type).toBe('added')
  })

  it('exports readable differences', () => {
    const result = compareTexts(
      'old',
      'new',
      options
    )

    const output = formatDiff(result)

    expect(output).toContain('- old')
    expect(output).toContain('+ new')
  })

  it('calculates text statistics', () => {
    expect(getTextStats('hello world')).toEqual({
      characters: 11,
      words: 2,
      lines: 1,
      bytes: 11,
    })
  })

  it('rejects oversized inputs', () => {
    expect(() =>
      compareTexts(
        'a'.repeat(500001),
        '',
        options
      )
    ).toThrow()
  })

  it('rejects oversized comparison matrices', () => {
    const text = Array(2100).fill('a').join('\n')

    expect(() =>
      compareTexts(text, text, options)
    ).toThrow()
  })
})
