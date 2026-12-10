
export type Base64Variant = 'standard' | 'url'
export type ConversionMode = 'encode' | 'decode'

export interface Base64Result {
  success: boolean
  output: string
  error?: string
  inputSize: number
  outputSize: number
}

export function getByteSize(text: string): number {
  return new TextEncoder().encode(text).length
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function encodeBase64(
  input: string,
  variant: Base64Variant = 'standard'
): string {
  const bytes = new TextEncoder().encode(input)

  let binary = ''

  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }

  const encoded = btoa(binary)

  if (variant === 'url') {
    return encoded
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  }

  return encoded
}

export function decodeBase64(
  input: string,
  variant: Base64Variant = 'standard'
): string {
  let clean = input.replace(/\s/g, '')

  const pattern =
    variant === 'url'
      ? /^[A-Za-z0-9_-]*={0,2}$/
      : /^[A-Za-z0-9+/]*={0,2}$/

  if (!pattern.test(clean)) {
    throw new Error('Invalid Base64 characters.')
  }

  const hasPadding = clean.includes('=')

  if (hasPadding && clean.length % 4 !== 0) {
    throw new Error('Invalid Base64 padding.')
  }

  if (variant === 'url') {
    clean = clean
      .replace(/-/g, '+')
      .replace(/_/g, '/')
  }

  clean = clean.replace(/=+$/, '')

  if (clean.length % 4 === 1) {
    throw new Error('Invalid Base64 length.')
  }

  const padded = clean.padEnd(
    Math.ceil(clean.length / 4) * 4,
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

export function convertBase64(
  input: string,
  mode: ConversionMode,
  variant: Base64Variant
): Base64Result {
  try {
    const output =
      mode === 'encode'
        ? encodeBase64(input, variant)
        : decodeBase64(input, variant)

    return {
      success: true,
      output,
      inputSize: getByteSize(input),
      outputSize: getByteSize(output),
    }
  } catch (error) {
    return {
      success: false,
      output: '',
      inputSize: getByteSize(input),
      outputSize: 0,
      error:
        error instanceof Error
          ? error.message
          : 'Unable to convert Base64.',
    }
  }
}

export async function copyBase64(
  content: string
): Promise<void> {
  await navigator.clipboard.writeText(content)
}

export function downloadBase64(
  content: string,
  mode: ConversionMode
): void {
  const blob = new Blob([content], {
    type: 'text/plain;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download =
    mode === 'encode'
      ? 'encoded-base64.txt'
      : 'decoded-text.txt'

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
