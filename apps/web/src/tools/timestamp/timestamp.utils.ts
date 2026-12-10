export type TimestampUnit =
  | 'seconds'
  | 'milliseconds'
  | 'microseconds'
  | 'nanoseconds'

export interface TimestampResult {
  seconds: string
  milliseconds: string
  microseconds: string
  nanoseconds: string
  iso: string
  utc: string
  local: string
  timezone: string
  relative: string
}

const unitFactors: Record<TimestampUnit, bigint> = {
  seconds: 1000000000n,
  milliseconds: 1000000n,
  microseconds: 1000n,
  nanoseconds: 1n,
}

export function formatRelativeTime(
  milliseconds: number
): string {
  const difference = milliseconds - Date.now()

  const formatter = new Intl.RelativeTimeFormat(
    'en',
    { numeric: 'auto' }
  )

  const units: [
    Intl.RelativeTimeFormatUnit,
    number
  ][] = [
    ['year', 31536000000],
    ['month', 2592000000],
    ['week', 604800000],
    ['day', 86400000],
    ['hour', 3600000],
    ['minute', 60000],
    ['second', 1000],
  ]

  for (const [unit, size] of units) {
    if (
      Math.abs(difference) >= size ||
      unit === 'second'
    ) {
      return formatter.format(
        Math.round(difference / size),
        unit
      )
    }
  }

  return 'now'
}

function floorDivide(
  value: bigint,
  divisor: bigint
): bigint {
  const quotient = value / divisor

  return value < 0n && value % divisor !== 0n
    ? quotient - 1n
    : quotient
}

function formatDecimal(
  value: bigint,
  factor: bigint
): string {
  const negative = value < 0n
  const absolute = negative ? -value : value

  const whole = absolute / factor
  const remainder = absolute % factor

  const digits = factor.toString().length - 1

  const fraction = remainder
    .toString()
    .padStart(digits, '0')
    .replace(/0+$/, '')

  return (
    (negative ? '-' : '') +
    whole.toString() +
    (fraction ? `.${fraction}` : '')
  )
}

export function createTimestampResult(
  nanoseconds: bigint
): TimestampResult {
  const milliseconds = Number(
    floorDivide(nanoseconds, 1000000n)
  )

  const date = new Date(milliseconds)

  if (!Number.isFinite(date.getTime())) {
    throw new Error(
      'Timestamp is outside the supported date range.'
    )
  }

  const fraction =
    ((nanoseconds % 1000000000n) +
      1000000000n) % 1000000000n

  const iso = date.toISOString().replace(
    /\.\d{3}Z$/,
    `.${fraction.toString().padStart(9, '0')}Z`
  )

  return {
    seconds: formatDecimal(
      nanoseconds,
      unitFactors.seconds
    ),
    milliseconds: formatDecimal(
      nanoseconds,
      unitFactors.milliseconds
    ),
    microseconds: formatDecimal(
      nanoseconds,
      unitFactors.microseconds
    ),
    nanoseconds: nanoseconds.toString(),
    iso,
    utc: date.toUTCString(),
    local: date.toLocaleString(),
    timezone:
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    relative: formatRelativeTime(milliseconds),
  }
}

export function convertTimestamp(
  input: string,
  unit: TimestampUnit
): TimestampResult {
  const value = input.trim()

  if (!/^[+-]?\d+(\.\d+)?$/.test(value)) {
    throw new Error('Enter a valid numeric timestamp.')
  }

  if (value.length > 100) {
    throw new Error('Timestamp is too long.')
  }

  const negative = value.startsWith('-')

  const unsigned = value.replace(/^[+-]/, '')

  const [whole, fraction = ''] = unsigned.split('.')

  const factor = unitFactors[unit]
  const precision = factor.toString().length - 1

  if (fraction.length > precision) {
    throw new Error(
      'Timestamp precision exceeds nanoseconds.'
    )
  }

  const fractionalValue = BigInt(
    fraction.padEnd(precision, '0') || '0'
  )

  let nanoseconds =
    BigInt(whole) * factor + fractionalValue

  if (negative) {
    nanoseconds = -nanoseconds
  }

  return createTimestampResult(nanoseconds)
}

export function convertDate(
  input: string,
  timezone: 'local' | 'utc'
): TimestampResult {
  if (!input.trim()) {
    throw new Error('Select a valid date and time.')
  }

  const date = new Date(
    timezone === 'utc' ? `${input}Z` : input
  )

  if (!Number.isFinite(date.getTime())) {
    throw new Error('Invalid date or time.')
  }

  return createTimestampResult(
    BigInt(date.getTime()) * 1000000n
  )
}

export function getCurrentTimestamp(
  unit: TimestampUnit
): string {
  return formatDecimal(
    BigInt(Date.now()) * 1000000n,
    unitFactors[unit]
  )
}

export function getDateInputValue(
  date: Date,
  timezone: 'local' | 'utc'
): string {
  if (timezone === 'utc') {
    return date.toISOString().slice(0, 19)
  }

  const pad = (value: number) =>
    String(value).padStart(2, '0')

  return (
    `${date.getFullYear()}-` +
    `${pad(date.getMonth() + 1)}-` +
    `${pad(date.getDate())}T` +
    `${pad(date.getHours())}:` +
    `${pad(date.getMinutes())}:` +
    `${pad(date.getSeconds())}`
  )
}

export async function copyTimestamp(
  value: string
): Promise<void> {
  await navigator.clipboard.writeText(value)
}

export function downloadTimestamp(
  result: TimestampResult
): void {
  const blob = new Blob(
    [JSON.stringify(result, null, 2)],
    { type: 'application/json;charset=utf-8' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'devtoolkit-timestamp.json'

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
