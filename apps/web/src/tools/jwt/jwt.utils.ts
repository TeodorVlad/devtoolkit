
export interface JwtResult {
  success: boolean
  header: Record<string, unknown> | null
  payload: Record<string, unknown> | null
  signature: string
  algorithm: string
  issuedAt: string | null
  expiresAt: string | null
  notBefore: string | null
  isExpired: boolean | null
  isNotYetValid: boolean | null
  error?: string
}

// Decode Base64URL with UTF-8 support
export function decodeBase64Url(input: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) {
    throw new Error('Invalid Base64URL segment.')
  }

  if (input.length % 4 === 1) {
    throw new Error('Invalid Base64URL length.')
  }

  const base64 = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const padded = base64.padEnd(
    Math.ceil(base64.length / 4) * 4,
    '='
  )

  const binary = atob(padded)

  const bytes = Uint8Array.from(
    binary,
    (character) => character.charCodeAt(0)
  )

  return new TextDecoder('utf-8', {
    fatal: true,
  }).decode(bytes)
}

// Parse a JWT JSON segment
function parseSegment(
  segment: string
): Record<string, unknown> {
  const decoded: unknown = JSON.parse(
    decodeBase64Url(segment)
  )

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    Array.isArray(decoded)
  ) {
    throw new Error('JWT segment must be a JSON object.')
  }

  return decoded as Record<string, unknown>
}

// Convert Unix timestamps to ISO dates
export function formatTimestamp(
  timestamp: unknown
): string | null {
  if (
    typeof timestamp !== 'number' ||
    !Number.isFinite(timestamp)
  ) {
    return null
  }

  const date = new Date(timestamp * 1000)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return date.toISOString()
}

// Decode and inspect a JWT
export function decodeJwt(token: string): JwtResult {
  try {
    const cleanToken = token
      .trim()
      .replace(/^Bearer\s+/i, '')

    if (!cleanToken) {
      throw new Error('Please enter a JWT token.')
    }

    const parts = cleanToken.split('.')

    if (parts.length === 5) {
      throw new Error(
        'Encrypted JWTs (JWE) are not supported.'
      )
    }

    if (parts.length !== 3) {
      throw new Error(
        'Invalid JWT format. Expected three segments.'
      )
    }

    const [encodedHeader, encodedPayload, signature] =
      parts

    const header = parseSegment(encodedHeader)
    const payload = parseSegment(encodedPayload)

    if (
      typeof header.alg !== 'string' ||
      !header.alg.trim()
    ) {
      throw new Error('Missing JWT algorithm.')
    }

    if (
      signature &&
      !/^[A-Za-z0-9_-]+$/.test(signature)
    ) {
      throw new Error('Invalid signature encoding.')
    }

    if (header.alg !== 'none' && !signature) {
      throw new Error('Missing JWT signature.')
    }

    if (header.alg === 'none' && signature) {
      throw new Error(
        'An unsecured JWT must have an empty signature.'
      )
    }

    const now = Date.now() / 1000

    const expiration =
      typeof payload.exp === 'number' &&
      Number.isFinite(payload.exp)
        ? payload.exp
        : null

    const notBefore =
      typeof payload.nbf === 'number' &&
      Number.isFinite(payload.nbf)
        ? payload.nbf
        : null

    return {
      success: true,
      header,
      payload,
      signature,
      algorithm: header.alg,
      issuedAt: formatTimestamp(payload.iat),
      expiresAt: formatTimestamp(payload.exp),
      notBefore: formatTimestamp(payload.nbf),
      isExpired:
        expiration !== null
          ? now >= expiration
          : null,
      isNotYetValid:
        notBefore !== null
          ? now < notBefore
          : null,
    }
  } catch (error) {
    return {
      success: false,
      header: null,
      payload: null,
      signature: '',
      algorithm: 'Unknown',
      issuedAt: null,
      expiresAt: null,
      notBefore: null,
      isExpired: null,
      isNotYetValid: null,
      error:
        error instanceof Error
          ? error.message
          : 'Unable to decode JWT.',
    }
  }
}

// Format decoded JSON
export function formatJwtJson(
  data: Record<string, unknown> | null
): string {
  return data ? JSON.stringify(data, null, 2) : ''
}

// Copy decoded content
export async function copyJwtContent(
  content: string
): Promise<void> {
  await navigator.clipboard.writeText(content)
}

// Encode a string as Base64URL
function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input)

  const binary = Array.from(
    bytes,
    (byte) => String.fromCharCode(byte)
  ).join('')

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

// Generate an unsecured example JWT
// For demonstration only
export function generateExampleJwt(): string {
  const now = Math.floor(Date.now() / 1000)

  const header = {
    alg: 'none',
    typ: 'JWT',
  }

  const payload = {
    sub: '1234567890',
    name: 'DevToolkit User',
    role: 'developer',
    iss: 'devtoolkit',
    iat: now,
    exp: now + 3600,
  }

  return [
    encodeBase64Url(JSON.stringify(header)),
    encodeBase64Url(JSON.stringify(payload)),
    '',
  ].join('.')
}
