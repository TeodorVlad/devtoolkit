
export interface JsonResult {
  success: boolean
  output: string
  error?: string
  size: number
  lines: number
}

// Format JSON with configurable indentation
export function formatJson(
  input: string,
  indentation: number | string = 2
): JsonResult {
  try {
    const parsed = JSON.parse(input)
    const output = JSON.stringify(parsed, null, indentation)

    return createResult(output)
  } catch (error) {
    return createError(error)
  }
}

// Minify JSON
export function minifyJson(input: string): JsonResult {
  try {
    const parsed = JSON.parse(input)
    const output = JSON.stringify(parsed)

    return createResult(output)
  } catch (error) {
    return createError(error)
  }
}

// Validate JSON syntax
export function validateJson(input: string): JsonResult {
  try {
    JSON.parse(input)

    return createResult(input)
  } catch (error) {
    return createError(error)
  }
}

// Calculate size in bytes
export function getJsonSize(input: string): number {
  return new TextEncoder().encode(input).length
}

// Format file size
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

// Create successful result
function createResult(output: string): JsonResult {
  return {
    success: true,
    output,
    size: getJsonSize(output),
    lines: output.split('\n').length,
  }
}

// Handle processing errors
function createError(error: unknown): JsonResult {
  return {
    success: false,
    output: '',
    error:
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred.',
    size: 0,
    lines: 0,
  }
}

// Download JSON file
export function downloadJson(
  content: string,
  filename = 'formatted.json'
): void {
  const blob = new Blob([content], {
    type: 'application/json;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Copy content to clipboard
export async function copyToClipboard(
  content: string
): Promise<void> {
  await navigator.clipboard.writeText(content)
}
