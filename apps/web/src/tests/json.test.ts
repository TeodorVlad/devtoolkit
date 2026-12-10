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


describe('JSON Formatter additional coverage', () => {
  it('reports formatting errors', () => {
    const result = formatJson('{invalid}')

    expect(result.success).toBe(false)
    expect(result.output).toBe('')
    expect(result.error).toBeTruthy()
    expect(result.size).toBe(0)
    expect(result.lines).toBe(0)
  })

  it('reports minification errors', () => {
    const result = minifyJson('[1,]')

    expect(result.success).toBe(false)
    expect(result.error).toBeTruthy()
  })

  it('reports output byte and line counts', () => {
    const result = formatJson('{"a":1}', 2)

    expect(result.lines).toBe(3)
    expect(result.size).toBe(
      getJsonSize(result.output)
    )
  })

  it('preserves valid input during validation', () => {
    const input = '  {"a":1}  '

    expect(validateJson(input).output).toBe(input)
  })

  it('formats byte size boundaries', () => {
    expect(formatBytes(1023)).toBe('1023 B')
    expect(formatBytes(1024)).toBe('1.00 KB')
    expect(formatBytes(1048576)).toBe('1.00 MB')
  })

  it('formats null and boolean values', () => {
    expect(formatJson('null').output).toBe('null')
    expect(minifyJson(' true ').output).toBe('true')
  })

  it('uses default indentation', () => {
    expect(formatJson('{"a":1}').output).toBe(
      '{\n  "a": 1\n}'
    )
  })
})
