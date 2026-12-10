import { useEffect, useState } from 'react'

import {
  convertTimestamp,
  convertDate,
  getCurrentTimestamp,
  getDateInputValue,
  copyTimestamp,
  downloadTimestamp,
} from './timestamp.utils'

import type {
  TimestampUnit,
  TimestampResult,
} from './timestamp.utils'

import './TimestampConverter.css'

interface TimestampConverterProps {
  onBack: () => void
}

type ConversionMode = 'timestamp' | 'date'

const units: TimestampUnit[] = [
  'seconds',
  'milliseconds',
  'microseconds',
  'nanoseconds',
]

export default function TimestampConverter({
  onBack,
}: TimestampConverterProps) {
  const [now, setNow] = useState(Date.now)

  const [mode, setMode] =
    useState<ConversionMode>('timestamp')

  const [unit, setUnit] =
    useState<TimestampUnit>('seconds')

  const [timezone, setTimezone] =
    useState<'local' | 'utc'>('local')

  const [timestamp, setTimestamp] = useState('')
  const [date, setDate] = useState('')

  const [result, setResult] =
    useState<TimestampResult | null>(null)

  const [message, setMessage] = useState('')

  const [status, setStatus] =
    useState<'idle' | 'success' | 'error'>('idle')

  useEffect(() => {
    const timer = window.setInterval(
      () => setNow(Date.now()),
      1000
    )

    return () => window.clearInterval(timer)
  }, [])

  function resetResult() {
    setResult(null)
    setMessage('')
    setStatus('idle')
  }

  function handleConvert() {
    try {
      const converted =
        mode === 'timestamp'
          ? convertTimestamp(timestamp, unit)
          : convertDate(date, timezone)

      setResult(converted)
      setStatus('success')
      setMessage('Conversion completed successfully.')
    } catch (error) {
      setResult(null)
      setStatus('error')

      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to convert timestamp.'
      )
    }
  }

  function handleNow() {
    if (mode === 'timestamp') {
      setTimestamp(getCurrentTimestamp(unit))
    } else {
      setDate(
        getDateInputValue(new Date(), timezone)
      )
    }

    resetResult()
  }

  function handleExample() {
    if (mode === 'timestamp') {
      setTimestamp('1704067200')
      setUnit('seconds')
    } else {
      setDate('2024-01-01T00:00:00')
      setTimezone('utc')
    }

    resetResult()
  }

  function handleClear() {
    setTimestamp('')
    setDate('')
    resetResult()
  }

  async function handleCopy(value: string) {
    try {
      await copyTimestamp(value)
      setStatus('success')
      setMessage('Copied to clipboard.')
    } catch {
      setStatus('error')
      setMessage('Unable to access the clipboard.')
    }
  }

  const resultRows = result
    ? [
        ['Unix seconds', result.seconds],
        ['Unix milliseconds', result.milliseconds],
        ['Unix microseconds', result.microseconds],
        ['Unix nanoseconds', result.nanoseconds],
        ['ISO 8601 (UTC)', result.iso],
        ['UTC date', result.utc],
        ['Local date', result.local],
        ['Local timezone', result.timezone],
        ['Relative time', result.relative],
      ]
    : []

  return (
    <section className="ts-tool">

      <button
        className="ts-button"
        onClick={onBack}
      >
        &larr; Back to tools
      </button>

      <div className="ts-header">

        <div className="ts-icon">
          &#9719;
        </div>

        <div>
          <div className="ts-label">
            DEVELOPER TOOLS / DATA
          </div>

          <h1>Timestamp Converter</h1>

          <p>
            Convert Unix timestamps into readable dates
            and dates into Unix timestamps.
          </p>
        </div>

      </div>

      <div className="ts-privacy">
        Local processing - all conversions happen
        in your browser.
      </div>

      <div className="ts-live">

        <div className="ts-live-heading">
          <span className="ts-live-dot" />
          CURRENT UNIX TIMESTAMP
        </div>

        <div className="ts-live-value">
          {Math.floor(now / 1000)}
        </div>

        <div className="ts-live-bottom">

          <span>
            {new Date(now).toUTCString()}
          </span>

          <button
            className="ts-button"
            onClick={() =>
              handleCopy(
                String(Math.floor(now / 1000))
              )
            }
          >
            Copy
          </button>

        </div>

      </div>

      <div className="ts-settings">

        <div className="ts-setting">

          <label>CONVERSION MODE</label>

          <div className="ts-segmented">

            <button
              className={
                mode === 'timestamp' ? 'active' : ''
              }
              aria-pressed={mode === 'timestamp'}
              onClick={() => {
                setMode('timestamp')
                resetResult()
              }}
            >
              Timestamp to date
            </button>

            <button
              className={
                mode === 'date' ? 'active' : ''
              }
              aria-pressed={mode === 'date'}
              onClick={() => {
                setMode('date')
                resetResult()
              }}
            >
              Date to timestamp
            </button>

          </div>

        </div>

        {mode === 'timestamp' ? (

          <div className="ts-setting">

            <label htmlFor="ts-unit">
              TIMESTAMP UNIT
            </label>

            <select
              id="ts-unit"
              value={unit}
              onChange={event => {
                setUnit(
                  event.target.value as TimestampUnit
                )
                resetResult()
              }}
            >
              {units.map(item => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() +
                    item.slice(1)}
                </option>
              ))}
            </select>

          </div>

        ) : (

          <div className="ts-setting">

            <label htmlFor="ts-timezone">
              INPUT TIMEZONE
            </label>

            <select
              id="ts-timezone"
              value={timezone}
              onChange={event => {
                setTimezone(
                  event.target.value as 'local' | 'utc'
                )
                resetResult()
              }}
            >
              <option value="local">
                Local timezone
              </option>

              <option value="utc">
                UTC
              </option>
            </select>

          </div>

        )}

      </div>

      <div className="ts-panel">

        <div className="ts-panel-header">
          {mode === 'timestamp'
            ? 'UNIX TIMESTAMP'
            : 'DATE AND TIME'}
        </div>

        <div className="ts-input-area">

          {mode === 'timestamp' ? (

            <input
              className="ts-main-input"
              type="text"
              inputMode="decimal"
              value={timestamp}
              onChange={event => {
                setTimestamp(event.target.value)
                resetResult()
              }}
              placeholder="Enter a Unix timestamp..."
              aria-label="Unix timestamp"
              spellCheck={false}
            />

          ) : (

            <input
              className="ts-main-input"
              type="datetime-local"
              step={1}
              value={date}
              onChange={event => {
                setDate(event.target.value)
                resetResult()
              }}
              aria-label="Date and time"
            />

          )}

          <p>
            {mode === 'timestamp'
              ? `Input interpreted as ${unit}.`
              : timezone === 'utc'
                ? 'Input interpreted as UTC.'
                : `Input interpreted in ${
                    Intl.DateTimeFormat()
                      .resolvedOptions().timeZone
                  }.`}
          </p>

        </div>

      </div>

      <div className="ts-toolbar">

        <button
          className="ts-button primary"
          onClick={handleConvert}
          disabled={
            mode === 'timestamp'
              ? !timestamp.trim()
              : !date
          }
        >
          Convert
        </button>

        <button
          className="ts-button"
          onClick={handleNow}
        >
          Use current time
        </button>

        <button
          className="ts-button"
          onClick={handleExample}
        >
          Load example
        </button>

        <button
          className="ts-button"
          onClick={handleClear}
        >
          Clear
        </button>

      </div>

      {result && (

        <>

          <div className="ts-results-heading">

            <h2>Conversion results</h2>

            <div className="ts-result-actions">

              <button
                className="ts-button"
                onClick={() =>
                  handleCopy(
                    JSON.stringify(result, null, 2)
                  )
                }
              >
                Copy JSON
              </button>

              <button
                className="ts-button"
                onClick={() =>
                  downloadTimestamp(result)
                }
              >
                Download
              </button>

            </div>

          </div>

          <div className="ts-results">

            {resultRows.map(([label, value]) => (

              <div
                className="ts-result"
                key={label}
              >

                <div className="ts-result-content">

                  <span>{label}</span>

                  <code>{value}</code>

                </div>

                <button
                  className="ts-copy"
                  onClick={() => handleCopy(value)}
                >
                  Copy
                </button>

              </div>

            ))}

          </div>

        </>

      )}

      {status !== 'idle' && (

        <div
          className={`ts-status ${status}`}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </div>

      )}

      <div className="ts-panel ts-reference">

        <div className="ts-panel-header">
          TIMESTAMP UNIT REFERENCE
        </div>

        {[
          ['Seconds', '1 second'],
          ['Milliseconds', '1 / 1,000 second'],
          ['Microseconds', '1 / 1,000,000 second'],
          ['Nanoseconds', '1 / 1,000,000,000 second'],
        ].map(([label, value]) => (

          <div
            className="ts-reference-row"
            key={label}
          >
            <strong>{label}</strong>
            <span>{value}</span>
          </div>

        ))}

      </div>

      <div className="ts-info">

        <h3>About Unix timestamps</h3>

        <p>
          Unix time represents elapsed seconds since
          January 1, 1970, at 00:00:00 UTC.
          Negative timestamps represent earlier dates.
        </p>

        <p>
          This converter uses BigInt to preserve
          timestamp precision up to nanoseconds.
          Standard JavaScript date displays are limited
          to millisecond precision.
        </p>

        <p>
          The live clock uses your device time.
          Local date conversion follows your browser's
          timezone and daylight saving rules.
          Relative time is approximate.
        </p>

      </div>

      <div className="ts-footer">
        DevToolkit - Timestamp Converter - v1.0.1
      </div>

    </section>
  )
}
