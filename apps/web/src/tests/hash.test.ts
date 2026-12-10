import {
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  algorithms,
  generateHash,
  generateAllHashes,
  getHashValue,
  compareHashes,
  formatFileSize,
} from '../tools/hash/hash.utils'

describe('Hash Generator', () => {
  it('supports all four configured algorithms', () => {
    expect(algorithms).toEqual([
      'SHA-1',
      'SHA-256',
      'SHA-384',
      'SHA-512',
    ])
  })

  it('generates the expected SHA-1 digest', async () => {
    const result = await generateHash('abc', 'SHA-1')

    expect(result.hex).toBe(
      'a9993e364706816aba3e25717850c26c9cd0d89d'
    )

    expect(result.bits).toBe(160)
  })

  it('generates the expected SHA-256 digest', async () => {
    const result = await generateHash('abc', 'SHA-256')

    expect(result.hex).toBe(
      'ba7816bf8f01cfea414140de5dae2223' +
      'b00361a396177a9cb410ff61f20015ad'
    )

    expect(result.bits).toBe(256)
  })

  it('generates the expected SHA-384 digest', async () => {
    const result = await generateHash('abc', 'SHA-384')

    expect(result.hex).toBe(
      'cb00753f45a35e8bb5a03d699ac65007' +
      '272c32ab0eded1631a8b605a43ff5bed' +
      '8086072ba1e7cc2358baeca134c825a7'
    )

    expect(result.bits).toBe(384)
  })

  it('generates the expected SHA-512 digest', async () => {
    const result = await generateHash('abc', 'SHA-512')

    expect(result.hex).toBe(
      'ddaf35a193617abacc417349ae204131' +
      '12e6fa4e89a97ea20a9eeee64b55d39a' +
      '2192992a274fc1a836ba3c23a3feebbd' +
      '454d4423643ce80e2a9ac94fa54ca49f'
    )

    expect(result.bits).toBe(512)
  })

  it('hashes empty input', async () => {
    const result = await generateHash('', 'SHA-256')

    expect(result.hex).toBe(
      'e3b0c44298fc1c149afbf4c8996fb924' +
      '27ae41e4649b934ca495991b7852b855'
    )
  })

  it('generates Base64 digests', async () => {
    const result = await generateHash('abc', 'SHA-256')

    expect(result.base64).toBe(
      'ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0='
    )
  })

  it('supports ArrayBuffer input', async () => {
    const buffer = new Uint8Array([97, 98, 99]).buffer

    const binary = await generateHash(
      buffer,
      'SHA-256'
    )

    const text = await generateHash(
      'abc',
      'SHA-256'
    )

    expect(binary.hex).toBe(text.hex)
  })

  it('encodes Unicode input consistently', async () => {
    const text = 'Espa\u00f1a'
    const bytes = new TextEncoder().encode(text)

    const buffer = new ArrayBuffer(bytes.length)
    new Uint8Array(buffer).set(bytes)

    const a = await generateHash(text, 'SHA-256')
    const b = await generateHash(buffer, 'SHA-256')

    expect(a.hex).toBe(b.hex)
  })

  it('generates all configured digests', async () => {
    const results = await generateAllHashes('hello')

    expect(results).toHaveLength(4)

    expect(
      results.map(result => result.algorithm)
    ).toEqual(algorithms)

    expect(
      results.map(result => result.bits)
    ).toEqual([160, 256, 384, 512])
  })

  it('produces deterministic hashes', async () => {
    const a = await generateHash('hello', 'SHA-256')
    const b = await generateHash('hello', 'SHA-256')

    expect(a.hex).toBe(b.hex)
  })

  it('distinguishes different inputs', async () => {
    const a = await generateHash('hello', 'SHA-256')
    const b = await generateHash('Hello', 'SHA-256')

    expect(a.hex).not.toBe(b.hex)
  })

  it('formats lowercase hexadecimal hashes', async () => {
    const result = await generateHash('abc', 'SHA-256')

    expect(
      getHashValue(result, 'hex')
    ).toBe(result.hex)
  })

  it('formats uppercase hexadecimal hashes', async () => {
    const result = await generateHash('abc', 'SHA-256')

    expect(
      getHashValue(result, 'hex', true)
    ).toBe(result.hex.toUpperCase())
  })

  it('preserves Base64 case', async () => {
    const result = await generateHash('abc', 'SHA-256')

    expect(
      getHashValue(result, 'base64', true)
    ).toBe(result.base64)
  })

  it('compares hexadecimal hashes case-insensitively', () => {
    expect(
      compareHashes('ABC123', 'abc123', 'hex')
    ).toBe(true)
  })

  it('compares Base64 hashes case-sensitively', () => {
    expect(
      compareHashes('ABC=', 'abc=', 'base64')
    ).toBe(false)

    expect(
      compareHashes('ABC=', 'ABC=', 'base64')
    ).toBe(true)
  })

  it('trims surrounding whitespace', () => {
    expect(
      compareHashes(' abc ', 'ABC', 'hex')
    ).toBe(true)
  })

  it('rejects empty comparisons', () => {
    expect(compareHashes('', '', 'hex')).toBe(false)
    expect(compareHashes('abc', ' ', 'hex')).toBe(false)
  })

  it('detects unequal hashes', () => {
    expect(
      compareHashes('abc', 'def', 'hex')
    ).toBe(false)
  })

  it('reports unavailable Web Crypto', async () => {
    vi.stubGlobal('crypto', undefined)

    try {
      await expect(
        generateHash('abc', 'SHA-256')
      ).rejects.toThrow(
        'Web Crypto requires a secure browser context.'
      )
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('formats file sizes', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(1024)).toBe('1.00 KB')
    expect(formatFileSize(1536)).toBe('1.50 KB')
    expect(formatFileSize(1048576)).toBe('1.00 MB')
  })
})
