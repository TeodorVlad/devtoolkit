export interface RegexMatch {
  value: string
  index: number
  end: number
  groups: (string | null)[]
  namedGroups: Record<string, string | null>
}

export interface RegexResult {
  success: boolean
  matches: RegexMatch[]
  truncated: boolean
  error?: string
}

export function testRegex(
  pattern: string,
  flags: string,
  text: string
): RegexResult {
  try {
    const regex = new RegExp(pattern, flags)
    const matches: RegexMatch[] = []
    const multiple = regex.global || regex.sticky
    const limit = 1000

    let match: RegExpExecArray | null

    while ((match = regex.exec(text)) !== null) {
      if (matches.length >= limit) {
        return {
          success: true,
          matches,
          truncated: true,
        }
      }

      matches.push({
        value: match[0],
        index: match.index,
        end: match.index + match[0].length,
        groups: match.slice(1).map(
          value => value ?? null
        ),
        namedGroups: Object.fromEntries(
          Object.entries(match.groups ?? {}).map(
            ([key, value]) => [key, value ?? null]
          )
        ),
      })

      if (!multiple) break

      if (match[0].length === 0) {
        const point = text.codePointAt(regex.lastIndex)

        regex.lastIndex +=
          regex.unicode && point !== undefined &&
          point > 0xffff ? 2 : 1
      }
    }

    return {
      success: true,
      matches,
      truncated: false,
    }
  } catch (error) {
    return {
      success: false,
      matches: [],
      truncated: false,
      error: error instanceof Error
        ? error.message
        : 'Invalid regular expression.',
    }
  }
}

export function runRegex(
  pattern: string,
  flags: string,
  text: string
): Promise<RegexResult> {
  return new Promise(resolve => {
    const worker = new Worker(
      new URL('./regex.worker.ts', import.meta.url),
      { type: 'module' }
    )

    const finish = (result: RegexResult) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(result)
    }

    const timer = setTimeout(() => {
      finish({
        success: false,
        matches: [],
        truncated: false,
        error: 'Execution timed out after 2 seconds.',
      })
    }, 2000)

    worker.onmessage = event => finish(event.data)

    worker.onerror = () => finish({
      success: false,
      matches: [],
      truncated: false,
      error: 'Unable to execute regular expression.',
    })

    worker.postMessage({ pattern, flags, text })
  })
}
