import { describe, expect, it } from 'vitest'

import {
  formatJson,
  minifyJson,
  validateJson,
  getJsonSize,
  formatBytes,
} from '../tools/json/json.utils'

describe('JSON Formatter', () => {
  it('formats valid JSON', () => {
    const result = formatJson('{"name":"DevToolkit"}', 2)

    expect(result.success).toBe(true)
    expect(result.output).toBe(
      '{\n  "name": "DevToolkit"\n}'
    )
  })

  it('supports four-space indentation', () => {
    const result = formatJson('{"a":1}', 4)

    expect(result.success).toBe(true)
    expect(result.output).toContain('    "a": 1')
  })

  it('supports tab indentation', () => {
    const result = formatJson('{"a":1}', '\t')

    expect(result.success).toBe(true)
    expect(result.output).toContain('\t"a": 1')
  })

  it('minifies formatted JSON', () => {
    const result = minifyJson(
      '{\n  "name": "DevToolkit"\n}'
    )

    expect(result.success).toBe(true)
    expect(result.output).toBe(
      '{"name":"DevToolkit"}'
    )
  })

  it('validates valid JSON', () => {
    expect(
      validateJson('{"valid":true}').success
    ).toBe(true)
  })

  it('rejects invalid JSON', () => {
    expect(
      validateJson('{"value":}').success
    ).toBe(false)
  })

  it('rejects empty input', () => {
    expect(validateJson('').success).toBe(false)
  })

  it('supports JSON arrays', () => {
    expect(
      formatJson('[1,2,3]').success
    ).toBe(true)
  })

  it('supports primitive JSON values', () => {
    for (const value of [
      'null',
      'true',
      '42',
      '"hello"',
    ]) {
      expect(validateJson(value).success).toBe(true)
    }
  })

  it('calculates UTF-8 byte size', () => {
    expect(getJsonSize('hello')).toBe(5)
    expect(getJsonSize('\u00e9')).toBe(2)
  })

  it('formats byte counts', () => {
    expect(formatBytes(0)).toContain('0')
    expect(formatBytes(1024)).toContain('KB')
  })
})
