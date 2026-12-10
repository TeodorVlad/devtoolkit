export type EncodingMode =
  | 'component'
  | 'uri'
  | 'form'

export interface UrlResult {
  output: string
  inputLength: number
  outputLength: number
  inputBytes: number
  outputBytes: number
}

export interface QueryParameter {
  key: string
  value: string
}

export interface ParsedUrl {
  href: string
  protocol: string
  hostname: string
  port: string
  pathname: string
  search: string
  hash: string
  origin: string
  parameters: QueryParameter[]
}

function createResult(
  input: string,
  output: string
): UrlResult {
  const encoder = new TextEncoder()

  return {
    output,
    inputLength: input.length,
    outputLength: output.length,
    inputBytes: encoder.encode(input).length,
    outputBytes: encoder.encode(output).length,
  }
}

function validateInput(input: string): void {
  if (input.length > 500000) {
    throw new Error(
      'Input exceeds the 500,000 character limit.'
    )
  }
}

export function encodeUrl(
  input: string,
  mode: EncodingMode
): UrlResult {
  validateInput(input)

  let output: string

  switch (mode) {
    case 'component':
      output = encodeURIComponent(input)
      break

    case 'uri':
      output = encodeURI(input)
      break

    case 'form':
      output = encodeURIComponent(input)
        .replace(/[!'()~]/g, character =>
          '%' + character
            .charCodeAt(0)
            .toString(16)
            .toUpperCase()
        )
        .replace(/%20/g, '+')
      break
  }

  return createResult(input, output)
}

export function decodeUrl(
  input: string,
  mode: EncodingMode
): UrlResult {
  validateInput(input)

  try {
    let output: string

    switch (mode) {
      case 'component':
        output = decodeURIComponent(input)
        break

      case 'uri':
        output = decodeURI(input)
        break

      case 'form':
        output = decodeURIComponent(
          input.replace(/\+/g, ' ')
        )
        break
    }

    return createResult(input, output)
  } catch {
    throw new Error(
      'Invalid percent encoding or malformed UTF-8 sequence.'
    )
  }
}

export function parseUrl(input: string): ParsedUrl {
  validateInput(input)

  const value = input.trim()

  if (!value) {
    throw new Error('Enter a URL to inspect.')
  }

  let url: URL

  try {
    url = new URL(value)
  } catch {
    throw new Error(
      'Enter a valid absolute URL, including its protocol.'
    )
  }

  if (
    url.protocol !== 'http:' &&
    url.protocol !== 'https:'
  ) {
    throw new Error(
      'Only HTTP and HTTPS URLs are supported.'
    )
  }

  if (url.username || url.password) {
    throw new Error(
      'URLs containing credentials are not supported.'
    )
  }

  const parameters: QueryParameter[] = []

  url.searchParams.forEach((value, key) => {
    parameters.push({ key, value })
  })

  return {
    href: url.href,
    protocol: url.protocol,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    origin: url.origin,
    parameters,
  }
}

export function parseQueryString(
  input: string
): QueryParameter[] {
  validateInput(input)

  const parameters = new URLSearchParams(
    input.replace(/^\?/, '')
  )

  const result: QueryParameter[] = []

  parameters.forEach((value, key) => {
    result.push({ key, value })
  })

  return result
}

export function buildQueryString(
  parameters: QueryParameter[]
): string {
  const query = new URLSearchParams()

  for (const parameter of parameters) {
    query.append(
      parameter.key,
      parameter.value
    )
  }

  return query.toString()
}

export function buildUrl(
  base: string,
  parameters: QueryParameter[]
): string {
  const parsed = parseUrl(base)
  const url = new URL(parsed.href)

  url.search = buildQueryString(parameters)

  return url.href
}

export function getEncodingRatio(
  result: UrlResult
): number {
  if (result.inputBytes === 0) {
    return 0
  }

  return Math.round(
    result.outputBytes /
      result.inputBytes *
      100
  ) / 100
}

export async function copyUrlText(
  value: string
): Promise<void> {
  await navigator.clipboard.writeText(value)
}

export function downloadUrlText(
  value: string,
  filename = 'devtoolkit-url.txt'
): void {
  const blob = new Blob([value], {
    type: 'text/plain;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  )
}
