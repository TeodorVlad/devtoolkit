import { useState } from 'react'

import {
  encodeUrl,
  decodeUrl,
  parseUrl,
  parseQueryString,
  buildQueryString,
  buildUrl,
  getEncodingRatio,
  copyUrlText,
  downloadUrlText,
} from './url.utils'

import type {
  EncodingMode,
  UrlResult,
  ParsedUrl,
  QueryParameter,
} from './url.utils'

import './UrlEncoder.css'

interface UrlEncoderProps {
  onBack: () => void
}

type Tab =
  | 'encoder'
  | 'inspector'
  | 'builder'

type BuilderParameter = QueryParameter & {
  id: number
}

const exampleUrl =
  'https://example.com/search?q=hello+world&lang=en&page=2#results'

const modeDescriptions: Record<
  EncodingMode,
  string
> = {
  component:
    'Encode individual URL components, query values and path segments.',
  uri:
    'Encode complete URLs while preserving reserved URI delimiters.',
  form:
    'Encode form values using plus signs for spaces.',
}

export default function UrlEncoder({
  onBack,
}: UrlEncoderProps) {
  const [tab, setTab] =
    useState<Tab>('encoder')

  const [mode, setMode] =
    useState<EncodingMode>('component')

  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')

  const [result, setResult] =
    useState<UrlResult | null>(null)

  const [urlInput, setUrlInput] =
    useState('')

  const [parsed, setParsed] =
    useState<ParsedUrl | null>(null)

  const [baseUrl, setBaseUrl] =
    useState('https://example.com/search')

  const [queryInput, setQueryInput] =
    useState('')

  const [nextId, setNextId] =
    useState(2)

  const [parameters, setParameters] =
    useState<BuilderParameter[]>([
      { id: 0, key: 'q', value: '' },
      { id: 1, key: 'page', value: '1' },
    ])

  const [builtOutput, setBuiltOutput] =
    useState('')

  const [message, setMessage] =
    useState('')

  const [status, setStatus] =
    useState<'idle' | 'success' | 'error'>(
      'idle'
    )

  function notify(
    type: 'success' | 'error',
    text: string
  ) {
    setStatus(type)
    setMessage(text)
  }

  function resetStatus() {
    setStatus('idle')
    setMessage('')
  }

  function handleError(error: unknown) {
    notify(
      'error',
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred.'
    )
  }

  function resetEncoder() {
    setResult(null)
    setOutput('')
    resetStatus()
  }

  function handleConvert(
    action: 'encode' | 'decode'
  ) {
    try {
      const converted =
        action === 'encode'
          ? encodeUrl(input, mode)
          : decodeUrl(input, mode)

      setResult(converted)
      setOutput(converted.output)

      notify(
        'success',
        action === 'encode'
          ? 'URL encoded successfully.'
          : 'URL decoded successfully.'
      )
    } catch (error) {
      setResult(null)
      setOutput('')
      handleError(error)
    }
  }

  function handleExample() {
    if (mode === 'uri') {
      setInput(
        'https://example.com/search?q=hello world'
      )
    } else {
      setInput(
        'Hello World! & language=en #DevToolkit'
      )
    }

    resetEncoder()
  }

  function handleSwap() {
    setInput(output)
    setOutput('')
    setResult(null)
    resetStatus()
  }

  function handleInspect() {
    try {
      setParsed(parseUrl(urlInput))

      notify(
        'success',
        'URL inspected successfully.'
      )
    } catch (error) {
      setParsed(null)
      handleError(error)
    }
  }

  function addParameter() {
    setParameters(previous => [
      ...previous,
      { id: nextId, key: '', value: '' },
    ])

    setNextId(previous => previous + 1)
    setBuiltOutput('')
    resetStatus()
  }

  function removeParameter(id: number) {
    setParameters(previous =>
      previous.filter(item => item.id !== id)
    )

    setBuiltOutput('')
    resetStatus()
  }

  function updateParameter(
    id: number,
    field: 'key' | 'value',
    value: string
  ) {
    setParameters(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, [field]: value }
          : item
      )
    )

    setBuiltOutput('')
    resetStatus()
  }

  function replaceParameters(
    items: QueryParameter[]
  ) {
    setParameters(
      items.map((item, index) => ({
        ...item,
        id: nextId + index,
      }))
    )

    setNextId(previous =>
      previous + items.length
    )

    setBuiltOutput('')
    resetStatus()
  }

  function handleImportQuery() {
    try {
      replaceParameters(
        parseQueryString(queryInput)
      )

      notify(
        'success',
        'Query parameters imported.'
      )
    } catch (error) {
      handleError(error)
    }
  }

  function handleBuild(
    type: 'url' | 'query'
  ) {
    try {
      const valid = parameters.filter(
        item =>
          item.key !== '' ||
          item.value !== ''
      )

      const built =
        type === 'url'
          ? buildUrl(baseUrl, valid)
          : buildQueryString(valid)

      setBuiltOutput(built)

      notify(
        'success',
        'Output generated successfully.'
      )
    } catch (error) {
      setBuiltOutput('')
      handleError(error)
    }
  }

  function loadInspectorIntoBuilder() {
    if (!parsed) return

    const url = new URL(parsed.href)
    url.search = ''

    setBaseUrl(url.href)
    replaceParameters(parsed.parameters)
    setTab('builder')
  }

  async function handleCopy(value: string) {
    try {
      await copyUrlText(value)

      notify(
        'success',
        'Copied to clipboard.'
      )
    } catch {
      notify(
        'error',
        'Unable to access the clipboard.'
      )
    }
  }

  const urlParts = parsed
    ? [
        ['Full URL', parsed.href],
        ['Protocol', parsed.protocol],
        ['Hostname', parsed.hostname],
        ['Port', parsed.port],
        ['Origin', parsed.origin],
        ['Pathname', parsed.pathname],
        ['Query string', parsed.search],
        ['Fragment', parsed.hash],
      ]
    : []

  return (
    <section className="ue-tool">

      <button
        className="ue-button"
        onClick={onBack}
      >
        &larr; Back to tools
      </button>

      <div className="ue-header">

        <div className="ue-icon">
          &#8599;
        </div>

        <div>
          <div className="ue-label">
            DEVELOPER TOOLS / ENCODING
          </div>

          <h1>URL Encoder</h1>

          <p>
            Encode, decode, inspect and build URLs
            directly in your browser.
          </p>
        </div>

      </div>

      <div className="ue-privacy">
        Local processing - URLs are processed in
        your browser without requesting their
        destinations.
      </div>

      <div className="ue-tabs">

        {([
          ['encoder', 'Encode / Decode'],
          ['inspector', 'URL Inspector'],
          ['builder', 'Query Builder'],
        ] as const).map(([value, label]) => (

          <button
            key={value}
            className={
              tab === value ? 'active' : ''
            }
            aria-pressed={tab === value}
            onClick={() => {
              setTab(value)
              resetStatus()
            }}
          >
            {label}
          </button>

        ))}

      </div>

      {tab === 'encoder' && (

        <>

          <div className="ue-settings">

            <label htmlFor="ue-mode">
              ENCODING MODE
            </label>

            <select
              id="ue-mode"
              value={mode}
              onChange={event => {
                setMode(
                  event.target.value as EncodingMode
                )
                resetEncoder()
              }}
            >
              <option value="component">
                URL Component
              </option>

              <option value="uri">
                Full URI
              </option>

              <option value="form">
                Form Encoding
              </option>
            </select>

            <p>{modeDescriptions[mode]}</p>

          </div>

          <div className="ue-toolbar">

            <button
              className="ue-button primary"
              onClick={() =>
                handleConvert('encode')
              }
            >
              Encode
            </button>

            <button
              className="ue-button primary"
              onClick={() =>
                handleConvert('decode')
              }
            >
              Decode
            </button>

            <button
              className="ue-button"
              onClick={handleSwap}
              disabled={!result}
            >
              Swap
            </button>

            <button
              className="ue-button"
              onClick={handleExample}
            >
              Load example
            </button>

            <button
              className="ue-button"
              onClick={() => {
                setInput('')
                resetEncoder()
              }}
            >
              Clear
            </button>

          </div>

          <div className="ue-editors">

            <div className="ue-panel">

              <div className="ue-panel-header">

                <span>INPUT</span>

                <button
                  className="ue-small-button"
                  onClick={() =>
                    handleCopy(input)
                  }
                  disabled={!input}
                >
                  Copy
                </button>

              </div>

              <textarea
                className="ue-editor"
                value={input}
                onChange={event => {
                  setInput(event.target.value)
                  resetEncoder()
                }}
                placeholder="Enter text or a URL..."
                aria-label="URL input"
                maxLength={500000}
                spellCheck={false}
              />

              <div className="ue-panel-footer">
                {input.length} characters
              </div>

            </div>

            <div className="ue-panel">

              <div className="ue-panel-header">

                <span>OUTPUT</span>

                <div className="ue-actions">

                  <button
                    className="ue-small-button"
                    onClick={() =>
                      handleCopy(output)
                    }
                    disabled={!result}
                  >
                    Copy
                  </button>

                  <button
                    className="ue-small-button"
                    onClick={() =>
                      downloadUrlText(output)
                    }
                    disabled={!result}
                  >
                    Download
                  </button>

                </div>

              </div>

              <textarea
                className="ue-editor"
                value={output}
                readOnly
                placeholder="Result appears here..."
                aria-label="URL output"
                spellCheck={false}
              />

              <div className="ue-panel-footer">
                {output.length} characters
              </div>

            </div>

          </div>

          {result && (

            <div className="ue-stats">

              <div className="ue-stat">
                <span>INPUT SIZE</span>
                <strong>
                  {result.inputBytes} B
                </strong>
              </div>

              <div className="ue-stat">
                <span>OUTPUT SIZE</span>
                <strong>
                  {result.outputBytes} B
                </strong>
              </div>

              <div className="ue-stat">
                <span>SIZE RATIO</span>
                <strong>
                  {getEncodingRatio(result)}x
                </strong>
              </div>

              <div className="ue-stat">
                <span>CHARACTER CHANGE</span>
                <strong>
                  {result.outputLength -
                    result.inputLength}
                </strong>
              </div>

            </div>

          )}

          <div className="ue-section-heading">
            <h2>Percent encoding reference</h2>
          </div>

          <div className="ue-reference">

            {[
              ['Space', '%20'],
              ['!', '%21'],
              ['#', '%23'],
              ['$', '%24'],
              ['%', '%25'],
              ['&', '%26'],
              ['+', '%2B'],
              ['/', '%2F'],
              [':', '%3A'],
              ['=', '%3D'],
              ['?', '%3F'],
              ['@', '%40'],
            ].map(([character, encoded]) => (

              <button
                key={character}
                onClick={() =>
                  handleCopy(encoded)
                }
                title={`Copy ${encoded}`}
              >
                <strong>{character}</strong>
                <code>{encoded}</code>
              </button>

            ))}

          </div>

        </>

      )}

      {tab === 'inspector' && (

        <>

          <div className="ue-panel">

            <div className="ue-panel-header">
              URL TO INSPECT
            </div>

            <div className="ue-panel-body">

              <input
                className="ue-input"
                value={urlInput}
                onChange={event => {
                  setUrlInput(event.target.value)
                  setParsed(null)
                  resetStatus()
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    handleInspect()
                  }
                }}
                placeholder="https://example.com/path?key=value"
                aria-label="URL to inspect"
                spellCheck={false}
              />

              <div className="ue-toolbar">

                <button
                  className="ue-button primary"
                  onClick={handleInspect}
                >
                  Inspect URL
                </button>

                <button
                  className="ue-button"
                  onClick={() => {
                    setUrlInput(exampleUrl)
                    setParsed(null)
                    resetStatus()
                  }}
                >
                  Load example
                </button>

                <button
                  className="ue-button"
                  onClick={() => {
                    setUrlInput('')
                    setParsed(null)
                    resetStatus()
                  }}
                >
                  Clear
                </button>

              </div>

            </div>

          </div>

          {parsed && (

            <>

              <div className="ue-section-heading">

                <h2>URL components</h2>

                <button
                  className="ue-button"
                  onClick={() =>
                    handleCopy(
                      JSON.stringify(
                        parsed,
                        null,
                        2
                      )
                    )
                  }
                >
                  Copy JSON
                </button>

              </div>

              <div className="ue-components">

                {urlParts.map(([label, value]) => (

                  <div
                    className="ue-component"
                    key={label}
                  >

                    <div>
                      <span>{label}</span>
                      <code>
                        {value || '(empty)'}
                      </code>
                    </div>

                    <button
                      className="ue-small-button"
                      onClick={() =>
                        handleCopy(value)
                      }
                      disabled={!value}
                    >
                      Copy
                    </button>

                  </div>

                ))}

              </div>

              <div className="ue-section-heading">

                <h2>
                  Query parameters
                  ({parsed.parameters.length})
                </h2>

                <button
                  className="ue-button"
                  onClick={
                    loadInspectorIntoBuilder
                  }
                >
                  Edit in Query Builder
                </button>

              </div>

              <div className="ue-panel">

                <div className="ue-query-table">

                  <div className="ue-query-heading">
                    <span>KEY</span>
                    <span>VALUE</span>
                  </div>

                  {parsed.parameters.length === 0 ? (

                    <p className="ue-empty">
                      No query parameters found.
                    </p>

                  ) : (

                    parsed.parameters.map(
                      (parameter, index) => (

                        <div
                          className="ue-query-row"
                          key={index}
                        >
                          <code>
                            {parameter.key}
                          </code>

                          <code>
                            {parameter.value}
                          </code>
                        </div>

                      )
                    )

                  )}

                </div>

              </div>

            </>

          )}

        </>

      )}

      {tab === 'builder' && (

        <>

          <div className="ue-panel">

            <div className="ue-panel-header">
              BASE URL
            </div>

            <div className="ue-panel-body">

              <input
                className="ue-input"
                value={baseUrl}
                onChange={event => {
                  setBaseUrl(event.target.value)
                  setBuiltOutput('')
                  resetStatus()
                }}
                placeholder="https://example.com/search"
                aria-label="Base URL"
                spellCheck={false}
              />

              <p className="ue-hint">
                Existing query parameters in the
                base URL will be replaced.
              </p>

            </div>

          </div>

          <div className="ue-section-heading">

            <h2>Query parameters</h2>

            <button
              className="ue-button"
              onClick={addParameter}
            >
              + Add parameter
            </button>

          </div>

          <div className="ue-panel">

            <div className="ue-builder-heading">
              <span>KEY</span>
              <span>VALUE</span>
              <span />
            </div>

            <div className="ue-builder-rows">

              {parameters.map(parameter => (

                <div
                  className="ue-builder-row"
                  key={parameter.id}
                >

                  <input
                    className="ue-input"
                    value={parameter.key}
                    onChange={event =>
                      updateParameter(
                        parameter.id,
                        'key',
                        event.target.value
                      )
                    }
                    placeholder="Parameter name"
                    aria-label="Parameter name"
                    spellCheck={false}
                  />

                  <input
                    className="ue-input"
                    value={parameter.value}
                    onChange={event =>
                      updateParameter(
                        parameter.id,
                        'value',
                        event.target.value
                      )
                    }
                    placeholder="Parameter value"
                    aria-label="Parameter value"
                    spellCheck={false}
                  />

                  <button
                    className="ue-remove"
                    onClick={() =>
                      removeParameter(parameter.id)
                    }
                    aria-label="Remove parameter"
                  >
                    &times;
                  </button>

                </div>

              ))}

              {parameters.length === 0 && (

                <p className="ue-empty">
                  Add a parameter to get started.
                </p>

              )}

            </div>

          </div>

          <div className="ue-toolbar">

            <button
              className="ue-button primary"
              onClick={() =>
                handleBuild('url')
              }
            >
              Build URL
            </button>

            <button
              className="ue-button"
              onClick={() =>
                handleBuild('query')
              }
            >
              Build query string
            </button>

            <button
              className="ue-button"
              onClick={() => {
                setBaseUrl(
                  'https://example.com/search'
                )

                replaceParameters([
                  {
                    key: 'q',
                    value: 'hello world',
                  },
                  {
                    key: 'lang',
                    value: 'en',
                  },
                  {
                    key: 'page',
                    value: '1',
                  },
                ])
              }}
            >
              Load example
            </button>

            <button
              className="ue-button"
              onClick={() => {
                replaceParameters([])
                setQueryInput('')
              }}
            >
              Clear parameters
            </button>

          </div>

          <div className="ue-panel">

            <div className="ue-panel-header">

              <span>GENERATED OUTPUT</span>

              <div className="ue-actions">

                <button
                  className="ue-small-button"
                  onClick={() =>
                    handleCopy(builtOutput)
                  }
                  disabled={!builtOutput}
                >
                  Copy
                </button>

                <button
                  className="ue-small-button"
                  onClick={() =>
                    downloadUrlText(
                      builtOutput,
                      'devtoolkit-query.txt'
                    )
                  }
                  disabled={!builtOutput}
                >
                  Download
                </button>

              </div>

            </div>

            <textarea
              className="ue-editor compact"
              value={builtOutput}
              readOnly
              aria-label="Generated URL"
              placeholder="Generated output appears here..."
            />

          </div>

          <div className="ue-section-heading">
            <h2>Import query string</h2>
          </div>

          <div className="ue-panel">

            <div className="ue-panel-body">

              <textarea
                className="ue-editor compact"
                value={queryInput}
                onChange={event =>
                  setQueryInput(event.target.value)
                }
                placeholder="q=hello+world&page=1"
                aria-label="Query string to import"
                spellCheck={false}
              />

              <button
                className="ue-button"
                onClick={handleImportQuery}
              >
                Import parameters
              </button>

              <p className="ue-hint">
                Importing replaces the current
                parameter list.
              </p>

            </div>

          </div>

        </>

      )}

      {status !== 'idle' && (

        <div
          className={`ue-status ${status}`}
          role={
            status === 'error'
              ? 'alert'
              : 'status'
          }
        >
          {message}
        </div>

      )}

      <div className="ue-info">

        <h3>About URL encoding</h3>

        <p>
          Percent encoding represents characters
          using their UTF-8 bytes and hexadecimal
          values prefixed with a percent sign.
        </p>

        <p>
          Component encoding is suitable for
          individual query values. Full URI
          encoding preserves reserved delimiters
          such as slashes and question marks.
        </p>

        <p>
          Form encoding represents spaces with
          plus signs. Query parameters support
          repeated keys and empty values.
        </p>

        <p>
          URL inspection uses the browser URL API.
          It does not check whether a destination
          exists or is safe to visit.
        </p>

        <p>
          Query parsing follows URLSearchParams
          behavior, which tolerates some malformed
          percent-encoded input.
        </p>

      </div>

      <div className="ue-footer">
        DevToolkit - URL Encoder - v1.0.0
      </div>

    </section>
  )
}
