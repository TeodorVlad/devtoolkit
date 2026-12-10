export type DiffType =
  | 'equal'
  | 'added'
  | 'removed'

export interface DiffLine {
  type: DiffType
  text: string
  originalText?: string
  oldLine: number | null
  newLine: number | null
}

export interface DiffOptions {
  ignoreCase: boolean
  ignoreWhitespace: boolean
  ignoreEmptyLines: boolean
}

export interface DiffResult {
  lines: DiffLine[]
  added: number
  removed: number
  unchanged: number
  originalLines: number
  modifiedLines: number
  similarity: number
  identical: boolean
}

interface SourceLine {
  text: string
  normalized: string
  number: number
}

export interface SideBySideRow {
  left: DiffLine | null
  right: DiffLine | null
}

function normalize(
  text: string,
  options: DiffOptions
): string {
  let value = text

  if (options.ignoreWhitespace) {
    value = value.trim().replace(/\s+/g, ' ')
  }

  if (options.ignoreCase) {
    value = value.toLowerCase()
  }

  return value
}

function prepareLines(
  text: string,
  options: DiffOptions
): SourceLine[] {
  if (!text.length) return []

  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line, index) => ({
      text: line,
      normalized: normalize(line, options),
      number: index + 1,
    }))
    .filter(line =>
      !options.ignoreEmptyLines ||
      line.text.trim().length > 0
    )
}

export function compareTexts(
  original: string,
  modified: string,
  options: DiffOptions
): DiffResult {
  if (
    original.length > 500000 ||
    modified.length > 500000
  ) {
    throw new Error(
      'Each input must contain fewer than 500,001 characters.'
    )
  }

  const a = prepareLines(original, options)
  const b = prepareLines(modified, options)

  const n = a.length
  const m = b.length

  if (n > 5000 || m > 5000) {
    throw new Error(
      'Maximum supported input is 5,000 lines per text.'
    )
  }

  const width = m + 1
  const cells = (n + 1) * width

  if (cells > 4000000) {
    throw new Error(
      'Comparison is too large. Reduce the number of lines.'
    )
  }

  const table = new Uint32Array(cells)

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const index = i * width + j

      if (a[i].normalized === b[j].normalized) {
        table[index] =
          table[(i + 1) * width + j + 1] + 1
      } else {
        table[index] = Math.max(
          table[(i + 1) * width + j],
          table[i * width + j + 1]
        )
      }
    }
  }

  const lines: DiffLine[] = []

  let i = 0
  let j = 0
  let added = 0
  let removed = 0
  let unchanged = 0

  while (i < n || j < m) {
    if (
      i < n &&
      j < m &&
      a[i].normalized === b[j].normalized
    ) {
      lines.push({
        type: 'equal',
        text: b[j].text,
        originalText: a[i].text,
        oldLine: a[i].number,
        newLine: b[j].number,
      })

      unchanged++
      i++
      j++
    } else if (
      i < n &&
      (
        j >= m ||
        table[(i + 1) * width + j] >=
          table[i * width + j + 1]
      )
    ) {
      lines.push({
        type: 'removed',
        text: a[i].text,
        oldLine: a[i].number,
        newLine: null,
      })

      removed++
      i++
    } else {
      lines.push({
        type: 'added',
        text: b[j].text,
        oldLine: null,
        newLine: b[j].number,
      })

      added++
      j++
    }
  }

  const similarity =
    n + m === 0
      ? 100
      : Math.round(
          (2 * unchanged / (n + m)) * 10000
        ) / 100

  return {
    lines,
    added,
    removed,
    unchanged,
    originalLines: n,
    modifiedLines: m,
    similarity,
    identical: added === 0 && removed === 0,
  }
}

export function createSideBySide(
  lines: DiffLine[]
): SideBySideRow[] {
  const rows: SideBySideRow[] = []

  let index = 0

  while (index < lines.length) {
    const line = lines[index]

    if (line.type === 'equal') {
      rows.push({
        left: { ...line, text: line.originalText ?? line.text },
        right: line,
      })

      index++
      continue
    }

    const removed: DiffLine[] = []
    const added: DiffLine[] = []

    while (
      index < lines.length &&
      lines[index].type !== 'equal'
    ) {
      const current = lines[index]

      if (current.type === 'removed') {
        removed.push(current)
      } else {
        added.push(current)
      }

      index++
    }

    const length = Math.max(
      removed.length,
      added.length
    )

    for (let i = 0; i < length; i++) {
      rows.push({
        left: removed[i] ?? null,
        right: added[i] ?? null,
      })
    }
  }

  return rows
}

export function formatDiff(
  result: DiffResult
): string {
  const prefix: Record<DiffType, string> = {
    equal: '  ',
    added: '+ ',
    removed: '- ',
  }

  return [
    '--- Original',
    '+++ Modified',
    '',
    ...result.lines.map(
      line => prefix[line.type] + line.text
    ),
  ].join('\n')
}

export function downloadDiff(
  result: DiffResult,
  format: 'txt' | 'json'
): void {
  const content =
    format === 'json'
      ? JSON.stringify(result, null, 2)
      : formatDiff(result)

  const blob = new Blob([content], {
    type:
      format === 'json'
        ? 'application/json;charset=utf-8'
        : 'text/plain;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `devtoolkit-diff.${format}`

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function getTextStats(text: string) {
  return {
    characters: text.length,
    words: text.trim()
      ? text.trim().split(/\s+/).length
      : 0,
    lines: text.length
      ? text.split(/\r\n|\r|\n/).length
      : 0,
    bytes: new TextEncoder().encode(text).length,
  }
}
