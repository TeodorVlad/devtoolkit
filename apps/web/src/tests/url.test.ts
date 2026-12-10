import { describe, expect, it } from 'vitest'

import {
  encodeUrl,
  decodeUrl,
  parseUrl,
  parseQueryString,
  buildQueryString,
  buildUrl,
  getEncodingRatio,
} from '../tools/url/url.utils'

describe('URL Encoder', () => {
  it('encodes spaces', () => {
    expect(
      encodeUrl('hello world', 'component').output
    ).toBe('hello%20world')
  })

  it('encodes reserved characters', () => {
    expect(
      encodeUrl('a&b=c', 'component').output
    ).toBe('a%26b%3Dc')
  })

  it('decodes URL components', () => {
    expect(
      decodeUrl(
        'hello%20world',
        'component'
      ).output
    ).toBe('hello world')
  })

  it('preserves URI delimiters', () => {
    expect(
      encodeUrl(
        'https://example.com/a b?q=x',
        'uri'
      ).output
    ).toBe('https://example.com/a%20b?q=x')
  })

  it('encodes form spaces as plus signs', () => {
    expect(
      encodeUrl('hello world', 'form').output
    ).toBe('hello+world')
  })

  it('decodes form plus signs', () => {
    expect(
      decodeUrl('hello+world', 'form').output
    ).toBe('hello world')
  })

  it('preserves literal plus signs', () => {
    expect(
      encodeUrl('a+b', 'form').output
    ).toBe('a%2Bb')
  })

  it('round-trips Unicode text', () => {
    const text = 'Espa\u00f1a \u00e9'

    const encoded = encodeUrl(
      text,
      'component'
    ).output

    expect(
      decodeUrl(encoded, 'component').output
    ).toBe(text)
  })

  it('rejects malformed percent encoding', () => {
    expect(() =>
      decodeUrl('%ZZ', 'component')
    ).toThrow()
  })

  it('rejects malformed UTF-8', () => {
    expect(() =>
      decodeUrl('%FF', 'component')
    ).toThrow()
  })

  it('parses absolute HTTPS URLs', () => {
    const result = parseUrl(
      'https://example.com:8080/path?q=test#section'
    )

    expect(result.protocol).toBe('https:')
    expect(result.hostname).toBe('example.com')
    expect(result.port).toBe('8080')
    expect(result.pathname).toBe('/path')
    expect(result.hash).toBe('#section')
  })

  it('rejects invalid absolute URLs', () => {
    expect(() => parseUrl('invalid')).toThrow()
  })

  it('rejects unsupported protocols', () => {
    expect(() =>
      parseUrl('ftp://example.com')
    ).toThrow()
  })

  it('rejects embedded credentials', () => {
    expect(() =>
      parseUrl('https://user:pass@example.com')
    ).toThrow()
  })

  it('preserves repeated query parameters', () => {
    expect(
      parseQueryString('tag=a&tag=b')
    ).toEqual([
      { key: 'tag', value: 'a' },
      { key: 'tag', value: 'b' },
    ])
  })

  it('preserves empty query values', () => {
    expect(
      parseQueryString('key=')
    ).toEqual([
      { key: 'key', value: '' },
    ])
  })

  it('builds encoded query strings', () => {
    expect(
      buildQueryString([
        { key: 'q', value: 'hello world' },
        { key: 'page', value: '1' },
      ])
    ).toBe('q=hello+world&page=1')
  })

  it('builds URLs with query parameters', () => {
    expect(
      buildUrl(
        'https://example.com/search',
        [{ key: 'q', value: 'hello' }]
      )
    ).toBe('https://example.com/search?q=hello')
  })

  it('replaces existing query parameters', () => {
    expect(
      buildUrl(
        'https://example.com/?old=1',
        [{ key: 'new', value: '2' }]
      )
    ).toBe('https://example.com/?new=2')
  })

  it('preserves URL fragments', () => {
    expect(
      buildUrl(
        'https://example.com/#section',
        [{ key: 'q', value: 'test' }]
      )
    ).toBe('https://example.com/?q=test#section')
  })

  it('calculates encoding size ratios', () => {
    expect(
      getEncodingRatio(
        encodeUrl(' ', 'component')
      )
    ).toBe(3)
  })

  it('handles empty input ratios', () => {
    expect(
      getEncodingRatio(
        encodeUrl('', 'component')
      )
    ).toBe(0)
  })

  it('rejects oversized inputs', () => {
    expect(() =>
      encodeUrl(
        'a'.repeat(500001),
        'component'
      )
    ).toThrow()
  })
})
