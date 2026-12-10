export type HashAlgorithm =
  | 'SHA-1'
  | 'SHA-256'
  | 'SHA-384'
  | 'SHA-512'

export type HashFormat = 'hex' | 'base64'

export const algorithms: HashAlgorithm[] = [
  'SHA-1',
  'SHA-256',
  'SHA-384',
  'SHA-512',
]

export interface HashResult {
  algorithm: HashAlgorithm
  hex: string
  base64: string
  bits: number
}

export async function generateHash(
  input: string | ArrayBuffer,
  algorithm: HashAlgorithm
): Promise<HashResult> {
  if (!globalThis.crypto?.subtle) {
    throw new Error(
      'Web Crypto requires a secure browser context.'
    )
  }

  const buffer =
    typeof input === 'string'
      ? new TextEncoder().encode(input)
      : input

  const digest = await crypto.subtle.digest(
    algorithm,
    buffer
  )

  const bytes = new Uint8Array(digest)

  const hex = Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')

  const binary = Array.from(bytes)
    .map(byte => String.fromCharCode(byte))
    .join('')

  return {
    algorithm,
    hex,
    base64: btoa(binary),
    bits: bytes.length * 8,
  }
}

export async function generateAllHashes(
  input: string | ArrayBuffer
): Promise<HashResult[]> {
  return Promise.all(
    algorithms.map(algorithm =>
      generateHash(input, algorithm)
    )
  )
}

export function getHashValue(
  result: HashResult,
  format: HashFormat,
  uppercase = false
): string {
  if (format === 'base64') {
    return result.base64
  }

  return uppercase
    ? result.hex.toUpperCase()
    : result.hex
}

export function compareHashes(
  first: string,
  second: string,
  format: HashFormat
): boolean {
  const a = first.trim()
  const b = second.trim()

  if (!a || !b) return false

  return format === 'hex'
    ? a.toLowerCase() === b.toLowerCase()
    : a === b
}

export function formatFileSize(
  bytes: number
): string {
  if (bytes < 1024) return `${bytes} B`

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export async function copyHash(
  value: string
): Promise<void> {
  await navigator.clipboard.writeText(value)
}

export function downloadHashes(
  results: HashResult[],
  format: HashFormat,
  uppercase: boolean
): void {
  const content = results
    .map(result =>
      `${result.algorithm}: ${getHashValue(
        result,
        format,
        uppercase
      )}`
    )
    .join('\n')

  const blob = new Blob([content], {
    type: 'text/plain;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'devtoolkit-hashes.txt'

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
