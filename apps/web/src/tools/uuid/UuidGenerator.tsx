import { useState } from 'react'

import {
  generateUuids,
  validateUuid,
  copyUuid,
  downloadUuids,
} from './uuid.utils'

import type {
  UuidVersion,
  UuidValidation,
} from './uuid.utils'

import './UuidGenerator.css'

interface UuidGeneratorProps {
  onBack: () => void
}

export default function UuidGenerator({
  onBack,
}: UuidGeneratorProps) {
  const [version, setVersion] =
    useState<UuidVersion>('v4')

  const [quantity, setQuantity] = useState('10')
  const [uppercase, setUppercase] = useState(false)
  const [hyphens, setHyphens] = useState(true)
  const [braces, setBraces] = useState(false)
  const [uuids, setUuids] = useState<string[]>([])

  const [exportFormat, setExportFormat] =
    useState<'txt' | 'json' | 'csv'>('txt')

  const [validationInput, setValidationInput] =
    useState('')

  const [validation, setValidation] =
    useState<UuidValidation | null>(null)

  const [message, setMessage] = useState('')

  const [status, setStatus] =
    useState<'idle' | 'success' | 'error'>('idle')

  function resetOutput() {
    setUuids([])
    setMessage('')
    setStatus('idle')
  }

  function handleGenerate(single = false) {
    try {
      const generated = generateUuids(
        single ? 1 : Number(quantity),
        {
          version,
          uppercase,
          hyphens,
          braces,
        }
      )

      setUuids(generated)
      setStatus('success')
      setMessage(
        `${generated.length} UUID${generated.length === 1 ? '' : 's'} generated successfully.`
      )
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to generate UUIDs.'
      )
    }
  }

  async function handleCopy(value: string) {
    try {
      await copyUuid(value)
      setStatus('success')
      setMessage('Copied to clipboard.')
    } catch {
      setStatus('error')
      setMessage('Unable to access the clipboard.')
    }
  }

  function handleClear() {
    resetOutput()
    setValidationInput('')
    setValidation(null)
  }

  function handleValidate() {
    setValidation(validateUuid(validationInput))
  }

  return (
    <section className="uuid-tool">

      <button
        className="uuid-button"
        onClick={onBack}
      >
        &larr; Back to tools
      </button>

      <div className="uuid-header">

        <div className="uuid-icon">
          &#8983;
        </div>

        <div>
          <div className="uuid-label">
            DEVELOPER TOOLS / DATA
          </div>

          <h1>UUID Generator</h1>

          <p>
            Generate, customize and validate universally
            unique identifiers.
          </p>
        </div>

      </div>

      <div className="uuid-privacy">
        Local processing - UUIDs are generated
        in your browser using secure random values.
      </div>

      <div className="uuid-settings">

        <div className="uuid-setting">

          <label htmlFor="uuid-version">
            UUID VERSION
          </label>

          <select
            id="uuid-version"
            value={version}
            onChange={event => {
              setVersion(
                event.target.value as UuidVersion
              )
              resetOutput()
            }}
          >
            <option value="v4">
              UUID v4 - Random
            </option>

            <option value="v7">
              UUID v7 - Time ordered
            </option>
          </select>

        </div>

        <div className="uuid-setting">

          <label htmlFor="uuid-quantity">
            QUANTITY
          </label>

          <input
            id="uuid-quantity"
            type="number"
            min={1}
            max={1000}
            step={1}
            value={quantity}
            onChange={event =>
              setQuantity(event.target.value)
            }
          />

        </div>

        <div className="uuid-setting">

          <label htmlFor="uuid-export">
            EXPORT FORMAT
          </label>

          <select
            id="uuid-export"
            value={exportFormat}
            onChange={event =>
              setExportFormat(
                event.target.value as 'txt' | 'json' | 'csv'
              )
            }
          >
            <option value="txt">Plain text</option>
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
          </select>

        </div>

      </div>

      <div className="uuid-options">

        <label>
          <input
            type="checkbox"
            checked={uppercase}
            onChange={event => {
              setUppercase(event.target.checked)
              resetOutput()
            }}
          />
          Uppercase
        </label>

        <label>
          <input
            type="checkbox"
            checked={hyphens}
            onChange={event => {
              setHyphens(event.target.checked)
              resetOutput()
            }}
          />
          Include hyphens
        </label>

        <label>
          <input
            type="checkbox"
            checked={braces}
            onChange={event => {
              setBraces(event.target.checked)
              resetOutput()
            }}
          />
          Wrap in braces
        </label>

      </div>

      <div className="uuid-toolbar">

        <button
          className="uuid-button primary"
          onClick={() => handleGenerate()}
        >
          Generate UUIDs
        </button>

        <button
          className="uuid-button"
          onClick={() => handleGenerate(true)}
        >
          Generate one
        </button>

        <button
          className="uuid-button"
          disabled={!uuids.length}
          onClick={() =>
            handleCopy(uuids.join('\n'))
          }
        >
          Copy all
        </button>

        <button
          className="uuid-button"
          disabled={!uuids.length}
          onClick={() =>
            downloadUuids(uuids, exportFormat)
          }
        >
          Download
        </button>

        <button
          className="uuid-button"
          onClick={handleClear}
        >
          Clear
        </button>

      </div>

      <div className="uuid-stats">

        <div>
          <span>GENERATED</span>
          <strong>{uuids.length}</strong>
        </div>

        <div>
          <span>VERSION</span>
          <strong>{version.toUpperCase()}</strong>
        </div>

        <div>
          <span>DUPLICATES IN BATCH</span>
          <strong>
            {uuids.length - new Set(uuids).size}
          </strong>
        </div>

      </div>

      <div className="uuid-panel">

        <div className="uuid-panel-header">
          GENERATED UUIDS

          <span>
            {uuids.length} identifiers
          </span>
        </div>

        <div className="uuid-results">

          {!uuids.length && (
            <div className="uuid-empty">
              <div>&#8983;</div>
              <h3>No UUIDs generated yet</h3>
              <p>
                Choose your settings and generate UUIDs.
              </p>
            </div>
          )}

          {uuids.map((uuid, index) => (

            <div
              className="uuid-result"
              key={`${index}-${uuid}`}
            >

              <span className="uuid-index">
                {String(index + 1).padStart(2, '0')}
              </span>

              <code>{uuid}</code>

              <button
                className="uuid-copy"
                onClick={() => handleCopy(uuid)}
              >
                Copy
              </button>

            </div>

          ))}

        </div>

      </div>

      {status !== 'idle' && (
        <div
          className={`uuid-status ${status}`}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </div>
      )}

      <div className="uuid-panel uuid-validator">

        <div className="uuid-panel-header">
          UUID VALIDATOR
        </div>

        <div className="uuid-validator-body">

          <p>
            Inspect the format, version and variant
            of an existing UUID.
          </p>

          <div className="uuid-validation-input">

            <input
              value={validationInput}
              onChange={event => {
                setValidationInput(event.target.value)
                setValidation(null)
              }}
              placeholder="Paste a UUID..."
              aria-label="UUID to validate"
              spellCheck={false}
            />

            <button
              className="uuid-button primary"
              disabled={!validationInput.trim()}
              onClick={handleValidate}
            >
              Validate
            </button>

          </div>

          {validation && (

            <div
              className={
                'uuid-status ' +
                (validation.valid ? 'success' : 'error')
              }
              role="status"
            >
              {validation.valid
                ? 'Valid UUID format.'
                : 'Invalid or unsupported UUID format.'}
            </div>

          )}

          {validation?.valid && (

            <div className="uuid-validation-details">

              <div>
                <span>VERSION</span>
                <strong>{validation.version}</strong>
              </div>

              <div>
                <span>VARIANT</span>
                <strong>{validation.variant}</strong>
              </div>

              <div>
                <span>NORMALIZED UUID</span>
                <code>{validation.normalized}</code>
              </div>

              {validation.timestamp && (
                <div>
                  <span>EMBEDDED TIMESTAMP (UTC)</span>
                  <strong>{validation.timestamp}</strong>
                </div>
              )}

              <button
                className="uuid-button"
                onClick={() =>
                  handleCopy(validation.normalized)
                }
              >
                Copy normalized UUID
              </button>

            </div>

          )}

        </div>

      </div>

      <div className="uuid-panel uuid-reference">

        <div className="uuid-panel-header">
          ABOUT UUID VERSIONS
        </div>

        <div className="uuid-reference-item">

          <strong>UUID v4</strong>

          <p>
            Randomly generated identifiers with
            122 random bits. Suitable for general-purpose
            identifiers.
          </p>

        </div>

        <div className="uuid-reference-item">

          <strong>UUID v7</strong>

          <p>
            Combines a 48-bit Unix timestamp in milliseconds
            with random data. Useful for time-ordered
            database identifiers.
          </p>

          <p>
            UUIDs generated within the same millisecond
            are not strictly monotonic in this implementation.
          </p>

        </div>

        <div className="uuid-reference-item">

          <strong>RFC 9562</strong>

          <p>
            The standard defining modern UUID formats.
            Format validation does not establish uniqueness
            or prove how an identifier was generated.
          </p>

          <a
            href="https://www.rfc-editor.org/rfc/rfc9562.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read RFC 9562 &rarr;
          </a>

        </div>

      </div>

      <div className="uuid-footer">
        DevToolkit - UUID Generator - v1.0.0
      </div>

    </section>
  )
}
