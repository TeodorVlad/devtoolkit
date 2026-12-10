
import { useState } from 'react'

import {
  convertBase64,
  encodeBase64,
  getByteSize,
  formatBytes,
  copyBase64,
  downloadBase64,
} from './base64.utils'

import type {
  Base64Variant,
  ConversionMode,
} from './base64.utils'

import './Base64Converter.css'

interface Base64ConverterProps {
  onBack: () => void
}

const EXAMPLE_TEXT =
  'Hello, DevToolkit!\nOpen source developer tools.\nUnicode support: España, café, 日本語.'

export default function Base64Converter({
  onBack,
}: Base64ConverterProps) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')

  const [mode, setMode] =
    useState<ConversionMode>('encode')

  const [variant, setVariant] =
    useState<Base64Variant>('standard')

  const [status, setStatus] = useState<
    'idle' | 'success' | 'error'
  >('idle')

  const [message, setMessage] = useState('')

  function resetResult() {
    setOutput('')
    setStatus('idle')
    setMessage('')
  }

  function handleConvert() {
    const result = convertBase64(
      input,
      mode,
      variant
    )

    if (result.success) {
      setOutput(result.output)
      setStatus('success')

      setMessage(
        mode === 'encode'
          ? 'Text encoded successfully.'
          : 'Base64 decoded successfully.'
      )
    } else {
      setOutput('')
      setStatus('error')

      setMessage(
        result.error || 'Conversion failed.'
      )
    }
  }

  function handleModeChange(
    newMode: ConversionMode
  ) {
    setMode(newMode)
    resetResult()
  }

  function handleExample() {
    setInput(
      mode === 'encode'
        ? EXAMPLE_TEXT
        : encodeBase64(EXAMPLE_TEXT, variant)
    )

    resetResult()
  }

  function handleClear() {
    setInput('')
    resetResult()
  }

  function handleSwap() {
    const previousInput = input

    setInput(output)
    setOutput(previousInput)

    setMode(
      mode === 'encode' ? 'decode' : 'encode'
    )

    setStatus('idle')
    setMessage('')
  }

  async function handleCopy() {
    try {
      await copyBase64(output)

      setStatus('success')
      setMessage('Output copied to clipboard.')
    } catch {
      setStatus('error')
      setMessage('Unable to access the clipboard.')
    }
  }

  return (
    <section className="base64-converter">

      <button
        className="b64-back-button"
        onClick={onBack}
      >
        ← Back to tools
      </button>

      <div className="b64-header">

        <div className="b64-header-icon">
          64
        </div>

        <div>

          <div className="b64-eyebrow">
            DEVELOPER TOOLS / ENCODING
          </div>

          <h1>Base64 Converter</h1>

          <p>
            Encode and decode Base64 strings
            with full UTF-8 support.
          </p>

        </div>

      </div>

      <div className="b64-privacy">
        <span className="b64-privacy-dot" />
        Local processing — your data stays
        in your browser.
      </div>

      <div className="b64-settings">

        <div className="b64-setting-group">

          <label>CONVERSION MODE</label>

          <div className="b64-segmented">

            <button
              className={
                mode === 'encode' ? 'active' : ''
              }
              aria-pressed={mode === 'encode'}
              onClick={() =>
                handleModeChange('encode')
              }
            >
              Encode
            </button>

            <button
              className={
                mode === 'decode' ? 'active' : ''
              }
              aria-pressed={mode === 'decode'}
              onClick={() =>
                handleModeChange('decode')
              }
            >
              Decode
            </button>

          </div>

        </div>

        <div className="b64-setting-group">

          <label htmlFor="base64-variant">
            BASE64 VARIANT
          </label>

          <select
            id="base64-variant"
            value={variant}
            onChange={(event) => {
              setVariant(
                event.target.value as Base64Variant
              )

              resetResult()
            }}
          >
            <option value="standard">
              Standard Base64
            </option>

            <option value="url">
              Base64URL
            </option>
          </select>

        </div>

      </div>

      <div className="b64-toolbar">

        <button
          className="b64-button primary"
          onClick={handleConvert}
          disabled={!input.length}
        >
          {mode === 'encode'
            ? 'Encode to Base64'
            : 'Decode Base64'}
        </button>

        <button
          className="b64-button"
          onClick={handleSwap}
          disabled={!output}
        >
          ⇄ Swap
        </button>

        <button
          className="b64-button"
          onClick={handleExample}
        >
          Load example
        </button>

        <button
          className="b64-button"
          onClick={handleClear}
        >
          Clear
        </button>

      </div>

      <div className="b64-editors">

        <div className="b64-panel">

          <div className="b64-panel-header">

            <span>
              {mode === 'encode'
                ? 'PLAIN TEXT'
                : 'BASE64 INPUT'}
            </span>

            <span className="b64-panel-label">
              INPUT
            </span>

          </div>

          <textarea
            className="b64-editor"
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              resetResult()
            }}
            placeholder={
              mode === 'encode'
                ? 'Enter text to encode...'
                : 'Paste Base64 to decode...'
            }
            aria-label="Base64 converter input"
            spellCheck={false}
            autoComplete="off"
          />

          <div className="b64-panel-footer">

            <span>
              {input.length} characters
            </span>

            <span>
              {formatBytes(getByteSize(input))}
            </span>

          </div>

        </div>

        <div className="b64-panel">

          <div className="b64-panel-header">

            <span>
              {mode === 'encode'
                ? 'BASE64 OUTPUT'
                : 'DECODED TEXT'}
            </span>

            <div className="b64-panel-actions">

              <button
                disabled={!output}
                onClick={handleCopy}
              >
                Copy
              </button>

              <button
                disabled={!output}
                onClick={() =>
                  downloadBase64(output, mode)
                }
              >
                Download
              </button>

            </div>

          </div>

          <textarea
            className="b64-editor b64-output"
            value={output}
            readOnly
            placeholder="Your result will appear here..."
            aria-label="Base64 converter output"
            spellCheck={false}
          />

          <div className="b64-panel-footer">

            <span>
              {output.length} characters
            </span>

            <span>
              {formatBytes(getByteSize(output))}
            </span>

          </div>

        </div>

      </div>

      {status !== 'idle' && (

        <div
          className={`b64-status ${status}`}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {status === 'success' ? '✓' : '⚠'}{' '}
          {message}
        </div>

      )}

      <div className="b64-info">

        <h3>About Base64</h3>

        <p>
          Base64 represents binary data using
          printable ASCII characters. Base64URL
          uses a URL-safe alphabet suitable for
          URLs and JWT segments.
        </p>

        <p>
          This tool converts UTF-8 text.
          Base64 is an encoding format,
          not encryption.
        </p>

      </div>

      <div className="b64-bottom-note">
        DevToolkit · Base64 Converter · v1.0.0
      </div>

    </section>
  )
}
