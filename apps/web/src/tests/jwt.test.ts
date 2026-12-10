import { describe, expect, it } from 'vitest'

import {
  decodeJwt,
  generateExampleJwt,
} from '../tools/jwt/jwt.utils'

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value)

  let binary = ''

  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function createToken(
  payload: Record<string, unknown>
): string {
  const header = encodeBase64Url(
    JSON.stringify({
      alg: 'none',
      typ: 'JWT',
    })
  )

  const body = encodeBase64Url(
    JSON.stringify(payload)
  )

  return `${header}.${body}.`
}

describe('JWT Decoder', () => {
  it('decodes an unsigned JWT', () => {
    const result = decodeJwt(
      createToken({
        sub: '123',
        name: 'DevToolkit',
      })
    )

    expect(result.success).toBe(true)
    expect(result.algorithm).toBe('none')
    expect(result.payload).toMatchObject({
      sub: '123',
      name: 'DevToolkit',
    })
  })

  it('decodes the generated example', () => {
    expect(
      decodeJwt(generateExampleJwt()).success
    ).toBe(true)
  })

  it('accepts a Bearer prefix', () => {
    const token = createToken({ sub: '123' })

    expect(
      decodeJwt(`Bearer ${token}`).success
    ).toBe(true)
  })

  it('rejects malformed tokens', () => {
    expect(
      decodeJwt('invalid').success
    ).toBe(false)
  })

  it('rejects empty tokens', () => {
    expect(
      decodeJwt('').success
    ).toBe(false)
  })

  it('rejects unsupported JWE tokens', () => {
    expect(
      decodeJwt('a.b.c.d.e').success
    ).toBe(false)
  })

  it('detects expired tokens', () => {
    const result = decodeJwt(
      createToken({
        exp: Math.floor(Date.now() / 1000) - 3600,
      })
    )

    expect(result.success).toBe(true)
    expect(result.isExpired).toBe(true)
  })

  it('detects future expiration dates', () => {
    const result = decodeJwt(
      createToken({
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    )

    expect(result.success).toBe(true)
    expect(result.isExpired).toBe(false)
  })

  it('detects tokens that are not yet valid', () => {
    const result = decodeJwt(
      createToken({
        nbf: Math.floor(Date.now() / 1000) + 3600,
      })
    )

    expect(result.success).toBe(true)
    expect(result.isNotYetValid).toBe(true)
  })

  it('preserves Unicode payload values', () => {
    const result = decodeJwt(
      createToken({
        name: 'Espa\u00f1a',
      })
    )

    expect(result.success).toBe(true)
    expect(result.payload).toMatchObject({
      name: 'Espa\u00f1a',
    })
  })
})
