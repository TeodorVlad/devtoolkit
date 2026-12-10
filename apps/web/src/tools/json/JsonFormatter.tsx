
import { useState } from 'react'
import {
  formatJson,
  minifyJson,
  validateJson,
  formatBytes,
  getJsonSize,
  downloadJson,
  copyToClipboard,
} from './json.utils'
import type { JsonResult } from './json.utils'
import './JsonFormatter.css'

interface JsonFormatterProps {
  onBack: () => void
}

const exampleJson = JSON.stringify(
  {
    name: 'DevToolkit',
    version: '0.1.0',
    openSource: true,
    features: [
      'JSON Formatter',
      'JWT Decoder',
      'Base64 Converter',
    ],
    author: {
      username: 'TeodorVlad',
      role: 'Developer',
    },
  },
  null,
  2
)

export default function JsonFormatter({
  onBack,
}: JsonFormatterProps) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [indentation, setIndentation] = useState('2')
  const [status, setStatus] = useState<
    'idle' | 'success' | 'error'
  >('idle')
  const [message, setMessage] = useState('')

  function handleResult(
    result: JsonResult,
    successMessage: string
  ) {
    setStatus(result.success ? 'success' : 'error')
    setMessage(
      result.success
        ? successMessage
        : result.error || 'Invalid JSON'
    )
    setOutput(result.output)
  }

  function handleFormat() {
    const spaces =
      indentation === 'tab' ? '\t' : Number(indentation)

    handleResult(
      formatJson(input, spaces),
      'JSON formatted successfully.'
    )
  }

  function handleMinify() {
    handleResult(
      minifyJson(input),
      'JSON minified successfully.'
    )
  }

  function handleValidate() {
    handleResult(
      validateJson(input),
      'Valid JSON. No syntax errors found.'
    )
  }

  function handleClear() {
    setInput('')
    setOutput('')
    setStatus('idle')
    setMessage('')
  }

  function handleExample() {
    setInput(exampleJson)
    setOutput('')
    setStatus('idle')
    setMessage('')
  }

  async function handleCopy() {
    try {
      await copyToClipboard(output)
      setStatus('success')
      setMessage('Copied to clipboard.')
    } catch {
      setStatus('error')
      setMessage('Unable to access the clipboard.')
    }
  }

  return (
    <section className="json-formatter">

      <button
        className="json-back-button"
        onClick={onBack}
      >
        ← Back to tools
      </button>

      <div className="json-header">
        <div className="json-header-icon">
          {'{ }'}
        </div>

        <div>
          <div className="json-eyebrow">
            DEVELOPER TOOLS / DATA
          </div>

          <h1>JSON Formatter</h1>

          <p>
            Format, validate and minify JSON directly
            in your browser.
          </p>
        </div>
      </div>

      <div className="json-privacy">
        <span className="json-privacy-dot" />
        Local processing — JSON data is not uploaded.
      </div>

      <div className="json-toolbar">

        <div className="json-actions">

          <button
            className="json-button primary"
            onClick={handleFormat}
            disabled={!input.trim()}
          >
            Format JSON
          </button>

          <button
            className="json-button"
            onClick={handleMinify}
            disabled={!input.trim()}
          >
            Minify
          </button>

          <button
            className="json-button"
            onClick={handleValidate}
            disabled={!input.trim()}
          >
            Validate
          </button>

        </div>

        <div className="json-settings">

          <label htmlFor="json-indentation">
            Indentation
          </label>

          <select
            id="json-indentation"
            value={indentation}
            onChange={(event) =>
              setIndentation(event.target.value)
            }
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="8">8 spaces</option>
            <option value="tab">Tab</option>
          </select>

        </div>

      </div>

      <div className="json-editors">

        <div className="json-panel">

          <div className="json-panel-header">

            <span>INPUT</span>

            <div className="json-panel-actions">

              <button onClick={handleExample}>
                Load example
              </button>

              <button onClick={handleClear}>
                Clear
              </button>

            </div>

          </div>

          <textarea
            className="json-editor"
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setOutput('')
              setStatus('idle')
              setMessage('')
            }}
            placeholder="Paste your JSON here..."
            aria-label="JSON input"
            spellCheck={false}
          />

          <div className="json-panel-footer">
            <span>
              {formatBytes(getJsonSize(input))}
            </span>

            <span>
              {input ? input.split('\n').length : 0} lines
            </span>
          </div>

        </div>

        <div className="json-panel">

          <div className="json-panel-header">

            <span>OUTPUT</span>

            <div className="json-panel-actions">

              <button
                onClick={handleCopy}
                disabled={!output}
              >
                Copy
              </button>

              <button
                onClick={() => downloadJson(output)}
                disabled={!output}
              >
                Download
              </button>

            </div>

          </div>

          <textarea
            className="json-editor"
            value={output}
            readOnly
            placeholder="Your processed JSON will appear here..."
            aria-label="JSON output"
            spellCheck={false}
          />

          <div className="json-panel-footer">
            <span>
              {formatBytes(getJsonSize(output))}
            </span>

            <span>
              {output ? output.split('\n').length : 0} lines
            </span>
          </div>

        </div>

      </div>

      {status !== 'idle' && (
        <div
          className={`json-status ${status}`}
          role="status"
        >
          <span>
            {status === 'success' ? '✓' : '⚠'}
          </span>

          {message}
        </div>
      )}

      <div className="json-bottom-note">
        DevToolkit · JSON Formatter · v1.0.1
      </div>

    </section>
  )
}
