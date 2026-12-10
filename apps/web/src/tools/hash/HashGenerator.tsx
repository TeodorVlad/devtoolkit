import { useState } from 'react'

import {
  algorithms,
  generateHash,
  generateAllHashes,
  getHashValue,
  compareHashes,
  formatFileSize,
  copyHash,
  downloadHashes,
} from './hash.utils'

import type {
  HashAlgorithm,
  HashFormat,
  HashResult,
} from './hash.utils'

import './HashGenerator.css'

interface HashGeneratorProps {
  onBack: () => void
}

type InputMode = 'text' | 'file'

const MAX_FILE_SIZE = 50 * 1024 * 1024

export default function HashGenerator({
  onBack,
}: HashGeneratorProps) {
  const [mode, setMode] =
    useState<InputMode>('text')

  const [input, setInput] = useState('')
  const [file, setFile] = useState<File | null>(null)

  const [algorithm, setAlgorithm] =
    useState<HashAlgorithm>('SHA-256')

  const [format, setFormat] =
    useState<HashFormat>('hex')

  const [uppercase, setUppercase] = useState(false)
  const [results, setResults] = useState<HashResult[]>([])
  const [loading, setLoading] = useState(false)
  const [expectedHash, setExpectedHash] = useState('')
  const [compareAlgorithm, setCompareAlgorithm] =
    useState<HashAlgorithm>('SHA-256')

  const [message, setMessage] = useState('')
  const [status, setStatus] =
    useState<'idle' | 'success' | 'error'>('idle')

  function resetResults() {
    setResults([])
    setMessage('')
    setStatus('idle')
    setExpectedHash('')
  }

  function changeMode(value: InputMode) {
    setMode(value)
    resetResults()
  }

  function selectFile(selected: File | null) {
    resetResults()

    if (!selected) {
      setFile(null)
      return
    }

    if (selected.size > MAX_FILE_SIZE) {
      setFile(null)
      setStatus('error')
      setMessage('Maximum file size is 50 MB.')
      return
    }

    setFile(selected)
  }

  async function handleGenerate(all = false) {
    if (mode === 'file' && !file) return

    setLoading(true)
    resetResults()

    try {
      const source =
        mode === 'file' && file
          ? await file.arrayBuffer()
          : input

      const generated = all
        ? await generateAllHashes(source)
        : [await generateHash(source, algorithm)]

      setResults(generated)
      setCompareAlgorithm(
        all ? 'SHA-256' : algorithm
      )

      setStatus('success')
      setMessage(
        `${generated.length} hash${generated.length === 1 ? '' : 'es'} generated successfully.`
      )
    } catch (error) {
      setStatus('error')

      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to generate hashes.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleExample() {
    setMode('text')
    setInput('Hello, DevToolkit!')
    resetResults()
  }

  function handleClear() {
    setInput('')
    setFile(null)
    resetResults()
  }

  async function handleCopy(value: string) {
    try {
      await copyHash(value)
      setStatus('success')
      setMessage('Hash copied to clipboard.')
    } catch {
      setStatus('error')
      setMessage('Unable to access the clipboard.')
    }
  }

  const comparisonResult = results.find(
    result => result.algorithm === compareAlgorithm
  )

  const hasComparison =
    Boolean(expectedHash.trim()) &&
    Boolean(comparisonResult)

  const hashesMatch =
    comparisonResult
      ? compareHashes(
          getHashValue(
            comparisonResult,
            format,
            uppercase
          ),
          expectedHash,
          format
        )
      : false

  const inputSize =
    mode === 'file'
      ? file?.size ?? 0
      : new TextEncoder().encode(input).length

  return (
    <section className="hash-tool">

      <button
        className="hash-button"
        onClick={onBack}
      >
        &larr; Back to tools
      </button>

      <div className="hash-header">

        <div className="hash-icon">#</div>

        <div>
          <div className="hash-label">
            DEVELOPER TOOLS / SECURITY
          </div>

          <h1>Hash Generator</h1>

          <p>
            Generate and compare cryptographic hashes
            for text and files.
          </p>
        </div>

      </div>

      <div className="hash-privacy">
        Local processing - your data is hashed in your browser.
      </div>

      <fieldset
        className="hash-fieldset"
        disabled={loading}
      >

        <div className="hash-settings">

          <div className="hash-setting">
            <label>INPUT TYPE</label>

            <div className="hash-segmented">
              <button
                className={mode === 'text' ? 'active' : ''}
                aria-pressed={mode === 'text'}
                onClick={() => changeMode('text')}
              >
                Text
              </button>

              <button
                className={mode === 'file' ? 'active' : ''}
                aria-pressed={mode === 'file'}
                onClick={() => changeMode('file')}
              >
                File
              </button>
            </div>
          </div>

          <div className="hash-setting">
            <label htmlFor="hash-algorithm">
              ALGORITHM
            </label>

            <select
              id="hash-algorithm"
              value={algorithm}
              onChange={event => {
                setAlgorithm(
                  event.target.value as HashAlgorithm
                )
                resetResults()
              }}
            >
              {algorithms.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="hash-setting">
            <label htmlFor="hash-format">
              OUTPUT FORMAT
            </label>

            <select
              id="hash-format"
              value={format}
              onChange={event => {
                setFormat(
                  event.target.value as HashFormat
                )
                setExpectedHash('')
              }}
            >
              <option value="hex">Hexadecimal</option>
              <option value="base64">Base64</option>
            </select>
          </div>

          {format === 'hex' && (
            <label className="hash-checkbox">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={event =>
                  setUppercase(event.target.checked)
                }
              />
              Uppercase
            </label>
          )}

        </div>

        <div className="hash-panel">

          <div className="hash-panel-header">
            {mode === 'text' ? 'TEXT INPUT' : 'FILE INPUT'}

            <span>{formatFileSize(inputSize)}</span>
          </div>

          {mode === 'text' ? (

            <textarea
              className="hash-editor"
              value={input}
              onChange={event => {
                setInput(event.target.value)
                resetResults()
              }}
              placeholder="Enter text to hash..."
              aria-label="Text to hash"
              spellCheck={false}
              autoComplete="off"
            />

          ) : (

            <div className="hash-file-area">

              <div className="hash-file-icon">#</div>

              <h3>
                {file ? file.name : 'Select a file'}
              </h3>

              <p>
                {file
                  ? formatFileSize(file.size)
                  : 'Any file type, up to 50 MB'}
              </p>

              <input
                key={file ? 'selected' : 'empty'}
                type="file"
                aria-label="Select file to hash"
                onChange={event =>
                  selectFile(
                    event.target.files?.[0] ?? null
                  )
                }
              />

            </div>

          )}

          <div className="hash-panel-footer">
            {mode === 'text'
              ? `${input.length} characters`
              : file?.name || 'No file selected'}

            <span>{formatFileSize(inputSize)}</span>
          </div>

        </div>

        <div className="hash-toolbar">

          <button
            className="hash-button primary"
            disabled={mode === 'file' && !file}
            onClick={() => handleGenerate()}
          >
            {loading ? 'Generating...' : 'Generate hash'}
          </button>

          <button
            className="hash-button"
            disabled={mode === 'file' && !file}
            onClick={() => handleGenerate(true)}
          >
            Generate all
          </button>

          <button
            className="hash-button"
            onClick={handleExample}
          >
            Load example
          </button>

          <button
            className="hash-button"
            onClick={handleClear}
          >
            Clear
          </button>

        </div>

      </fieldset>

      {loading && (
        <div className="hash-status" role="status">
          Generating cryptographic hashes...
        </div>
      )}

      {results.length > 0 && (
        <>

          <div className="hash-results-heading">

            <h2>Generated hashes</h2>

            <div className="hash-result-actions">

              <button
                className="hash-button"
                onClick={() =>
                  handleCopy(
                    results.map(result =>
                      `${result.algorithm}: ${getHashValue(
                        result,
                        format,
                        uppercase
                      )}`
                    ).join('\n')
                  )
                }
              >
                Copy all
              </button>

              <button
                className="hash-button"
                onClick={() =>
                  downloadHashes(
                    results,
                    format,
                    uppercase
                  )
                }
              >
                Download
              </button>

            </div>

          </div>

          <div className="hash-results">

            {results.map(result => (

              <div
                className="hash-panel"
                key={result.algorithm}
              >

                <div className="hash-panel-header">

                  <div className="hash-algorithm-name">
                    {result.algorithm}

                    <span className="hash-bits">
                      {result.bits} bits
                    </span>
                  </div>

                  <button
                    className="hash-copy"
                    onClick={() =>
                      handleCopy(
                        getHashValue(
                          result,
                          format,
                          uppercase
                        )
                      )
                    }
                  >
                    Copy
                  </button>

                </div>

                <pre className="hash-value">
                  {getHashValue(
                    result,
                    format,
                    uppercase
                  )}
                </pre>

                <div className="hash-panel-footer">
                  {getHashValue(
                    result,
                    format,
                    uppercase
                  ).length} characters

                  <span>
                    {format === 'hex'
                      ? 'Hexadecimal'
                      : 'Base64'}
                  </span>
                </div>

              </div>

            ))}

          </div>

          <div className="hash-panel hash-comparison">

            <div className="hash-panel-header">
              HASH COMPARISON
            </div>

            <div className="hash-comparison-body">

              <p>
                Compare a generated hash with an expected
                checksum.
              </p>

              <select
                aria-label="Comparison algorithm"
                value={compareAlgorithm}
                onChange={event =>
                  setCompareAlgorithm(
                    event.target.value as HashAlgorithm
                  )
                }
              >
                {results.map(result => (
                  <option
                    key={result.algorithm}
                    value={result.algorithm}
                  >
                    {result.algorithm}
                  </option>
                ))}
              </select>

              <textarea
                className="hash-expected"
                value={expectedHash}
                onChange={event =>
                  setExpectedHash(event.target.value)
                }
                placeholder="Paste expected hash..."
                aria-label="Expected hash"
                spellCheck={false}
              />

              {hasComparison && (

                <div
                  className={
                    'hash-status ' +
                    (hashesMatch ? 'success' : 'error')
                  }
                  role="status"
                >
                  {hashesMatch
                    ? 'Hashes match.'
                    : 'Hashes do not match.'}
                </div>

              )}

            </div>

          </div>

        </>
      )}

      {status !== 'idle' && message && (
        <div
          className={`hash-status ${status}`}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </div>
      )}

      <div className="hash-warning">
        <strong>Security notice</strong>

        <p>
          SHA-1 is included for legacy compatibility only.
          It is not suitable for collision-resistant
          security applications.
        </p>

        <p>
          General-purpose hashes are not suitable for
          password storage. Use a dedicated password
          hashing algorithm such as Argon2id.
        </p>
      </div>

      <div className="hash-panel hash-reference">

        <div className="hash-panel-header">
          SUPPORTED ALGORITHMS
        </div>

        {[
          ['SHA-1', '160 bits', 'Legacy'],
          ['SHA-256', '256 bits', 'SHA-2'],
          ['SHA-384', '384 bits', 'SHA-2'],
          ['SHA-512', '512 bits', 'SHA-2'],
        ].map(([name, bits, type]) => (

          <div
            className="hash-reference-row"
            key={name}
          >
            <strong>{name}</strong>
            <span>{bits}</span>
            <span>{type}</span>
          </div>

        ))}

      </div>

      <div className="hash-footer">
        DevToolkit - Hash Generator - v1.0.0
      </div>

    </section>
  )
}
