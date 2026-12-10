export type UuidVersion = 'v4' | 'v7'

export interface UuidOptions {
  version: UuidVersion
  uppercase: boolean
  hyphens: boolean
  braces: boolean
}

export interface UuidValidation {
  valid: boolean
  version: string
  variant: string
  normalized: string
  timestamp: string | null
}

function bytesToUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-')
}

export function generateUuidV4(): string {
  const bytes = crypto.getRandomValues(
    new Uint8Array(16)
  )

  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  return bytesToUuid(bytes)
}

export function generateUuidV7(): string {
  const bytes = crypto.getRandomValues(
    new Uint8Array(16)
  )

  let timestamp = Date.now()

  for (let index = 5; index >= 0; index--) {
    bytes[index] = timestamp % 256
    timestamp = Math.floor(timestamp / 256)
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x70
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  return bytesToUuid(bytes)
}

export function formatUuid(
  uuid: string,
  options: UuidOptions
): string {
  let output = uuid

  if (!options.hyphens) {
    output = output.replace(/-/g, '')
  }

  if (options.uppercase) {
    output = output.toUpperCase()
  }

  if (options.braces) {
    output = `{${output}}`
  }

  return output
}

export function generateUuids(
  count: number,
  options: UuidOptions
): string[] {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 1000
  ) {
    throw new Error(
      'Quantity must be between 1 and 1000.'
    )
  }

  return Array.from({ length: count }, () => {
    const uuid =
      options.version === 'v7'
        ? generateUuidV7()
        : generateUuidV4()

    return formatUuid(uuid, options)
  })
}

export function validateUuid(
  input: string
): UuidValidation {
  let value = input.trim()

  const invalid: UuidValidation = {
    valid: false,
    version: 'Unknown',
    variant: 'Unknown',
    normalized: '',
    timestamp: null,
  }

  if (
    value.startsWith('{') &&
    value.endsWith('}')
  ) {
    value = value.slice(1, -1)
  }

  if (/^[0-9a-f]{32}$/i.test(value)) {
    value = [
      value.slice(0, 8),
      value.slice(8, 12),
      value.slice(12, 16),
      value.slice(16, 20),
      value.slice(20, 32),
    ].join('-')
  }

  const pattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

  if (!pattern.test(value)) {
    return invalid
  }

  value = value.toLowerCase()

  if (value === '00000000-0000-0000-0000-000000000000') {
    return {
      valid: true,
      version: 'Nil UUID',
      variant: 'Special value',
      normalized: value,
      timestamp: null,
    }
  }

  if (value === 'ffffffff-ffff-ffff-ffff-ffffffffffff') {
    return {
      valid: true,
      version: 'Max UUID',
      variant: 'Special value',
      normalized: value,
      timestamp: null,
    }
  }

  const version = Number.parseInt(value[14], 16)
  const variant = Number.parseInt(value[19], 16)

  if (
    version < 1 ||
    version > 8 ||
    variant < 8 ||
    variant > 11
  ) {
    return invalid
  }

  let timestamp: string | null = null

  if (version === 7) {
    const milliseconds = Number.parseInt(
      value.replace(/-/g, '').slice(0, 12),
      16
    )

    timestamp = new Date(milliseconds).toISOString()
  }

  return {
    valid: true,
    version: `UUID v${version}`,
    variant: 'RFC 9562',
    normalized: value,
    timestamp,
  }
}

export async function copyUuid(
  value: string
): Promise<void> {
  await navigator.clipboard.writeText(value)
}

export function downloadUuids(
  uuids: string[],
  format: 'txt' | 'json' | 'csv'
): void {
  let content = uuids.join('\n')
  let mime = 'text/plain'

  if (format === 'json') {
    content = JSON.stringify(uuids, null, 2)
    mime = 'application/json'
  }

  if (format === 'csv') {
    content = 'uuid\n' + uuids.join('\n')
    mime = 'text/csv'
  }

  const blob = new Blob([content], {
    type: `${mime};charset=utf-8`,
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `devtoolkit-uuids.${format}`

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
