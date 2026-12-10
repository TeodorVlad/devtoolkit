import { describe, expect, it } from 'vitest'

import {
  encodeBase64,
  decodeBase64,
  convertBase64,
  getByteSize,
  formatBytes,
} from '../tools/base64/base64.utils'

describe('Base64 Converter', () => {
  it('encodes ASCII text', () => {
    expect(encodeBase64('hello')).toBe('aGVsbG8=')
  })

  it('decodes ASCII text', () => {
    expect(decodeBase64('aGVsbG8=')).toBe('hello')
  })

  it('encodes empty strings', () => {
    expect(encodeBase64('')).toBe('')
  })

  it('decodes empty strings', () => {
    expect(decodeBase64('')).toBe('')
  })

  it('supports Unicode text', () => {
    const text = 'Espa\u00f1a \u00e9 \u4f60\u597d'

    expect(
      decodeBase64(encodeBase64(text))
    ).toBe(text)
  })

  it('supports supplementary Unicode characters', () => {
    const text = '\u{1F600}'

    expect(
      decodeBase64(encodeBase64(text))
    ).toBe(text)
  })

  it('removes URL-safe padding', () => {
    expect(
      encodeBase64('hello', 'url')
    ).toBe('aGVsbG8')
  })

  it('decodes unpadded URL-safe values', () => {
    expect(
      decodeBase64('aGVsbG8', 'url')
    ).toBe('hello')
  })

  it('replaces URL-unsafe characters', () => {
    expect(
      encodeBase64('\u083e', 'url')
    ).toBe('4KC-')

    expect(
      encodeBase64('\u083f', 'url')
    ).toBe('4KC_')
  })

  it('decodes URL-safe characters', () => {
    expect(
      decodeBase64('4KC-', 'url')
    ).toBe('\u083e')

    expect(
      decodeBase64('4KC_', 'url')
    ).toBe('\u083f')
  })

  it('ignores whitespace in encoded input', () => {
    expect(
      decodeBase64('aGVs\n bG8=')
    ).toBe('hello')
  })

  it('accepts unpadded standard Base64', () => {
    expect(decodeBase64('aGVsbG8')).toBe('hello')
  })

  it('rejects invalid characters', () => {
    expect(() =>
      decodeBase64('abc!')
    ).toThrow('Invalid Base64 characters.')
  })

  it('rejects invalid padding', () => {
    expect(() =>
      decodeBase64('a=')
    ).toThrow('Invalid Base64 padding.')
  })

  it('rejects invalid lengths', () => {
    expect(() =>
      decodeBase64('a')
    ).toThrow('Invalid Base64 length.')
  })

  it('rejects malformed UTF-8', () => {
    expect(() => decodeBase64('/w==')).toThrow()
  })

  it('returns conversion metadata', () => {
    expect(
      convertBase64('hello', 'encode', 'standard')
    ).toEqual({
      success: true,
      output: 'aGVsbG8=',
      inputSize: 5,
      outputSize: 8,
    })
  })

  it('returns successful decoding metadata', () => {
    expect(
      convertBase64('aGVsbG8=', 'decode', 'standard')
    ).toEqual({
      success: true,
      output: 'hello',
      inputSize: 8,
      outputSize: 5,
    })
  })

  it('returns structured conversion errors', () => {
    const result = convertBase64(
      'invalid!',
      'decode',
      'standard'
    )

    expect(result.success).toBe(false)
    expect(result.output).toBe('')
    expect(result.outputSize).toBe(0)
    expect(result.inputSize).toBe(8)
    expect(result.error).toBeTruthy()
  })

  it('calculates UTF-8 byte sizes', () => {
    expect(getByteSize('hello')).toBe(5)
    expect(getByteSize('\u00e9')).toBe(2)
    expect(getByteSize('\u{1F600}')).toBe(4)
  })

  it('formats byte sizes', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1024)).toBe('1.00 KB')
    expect(formatBytes(1536)).toBe('1.50 KB')
    expect(formatBytes(1048576)).toBe('1.00 MB')
  })
})
