
import { useState } from 'react'
import {
  decodeJwt,
  formatJwtJson,
  copyJwtContent,
  generateExampleJwt,
} from './jwt.utils'
import type { JwtResult } from './jwt.utils'
import './JwtDecoder.css'

interface JwtDecoderProps {
  onBack: () => void
}

export default function JwtDecoder({
  onBack,
}: JwtDecoderProps) {
  const [token, setToken] = useState('')
  const [result, setResult] = useState<JwtResult | null>(null)
  const [message, setMessage] = useState('')
  const [copyError, setCopyError] = useState(false)

  function handleDecode() {
    setResult(decodeJwt(token))
    setMessage('')
    setCopyError(false)
  }

  function handleExample() {
    const example = generateExampleJwt()
    setToken(example)
    setResult(decodeJwt(example))
    setMessage('')
    setCopyError(false)
  }

  function handleClear() {
    setToken('')
    setResult(null)
    setMessage('')
    setCopyError(false)
  }

  async function handleCopy(
    content: string,
    label: string
  ) {
    try {
      await copyJwtContent(content)
      setMessage(`${label} copied to clipboard.`)
      setCopyError(false)
    } catch {
      setMessage('Unable to access the clipboard.')
      setCopyError(true)
    }
  }

  const header = formatJwtJson(result?.header ?? null)
  const payload = formatJwtJson(result?.payload ?? null)

  return (
    <section className="jwt-decoder">

      <button
        className="jwt-back-button"
        onClick={onBack}
      >
        ← Back to tools
      </button>

      <div className="jwt-header">

        <div className="jwt-header-icon">◈</div>

        <div>
          <div className="jwt-eyebrow">
            DEVELOPER TOOLS / SECURITY
          </div>

          <h1>JWT Decoder</h1>

          <p>
            Decode and inspect JSON Web Tokens
            directly in your browser.
          </p>
        </div>

      </div>

      <div className="jwt-privacy">
        <span className="jwt-privacy-dot" />
        Local processing — token contents are not uploaded.
      </div>

      <div className="jwt-warning">
        <span>⚠</span>

        <div>
          <strong>Signature verification is not performed.</strong>
          <p>
            Decoded claims are untrusted until the token
            signature and required claims are verified.
            Avoid pasting production credentials.
          </p>
        </div>
      </div>

      <div className="jwt-toolbar">

        <button
          className="jwt-button primary"
          onClick={handleDecode}
          disabled={!token.trim()}
        >
          Decode JWT
        </button>

        <button
          className="jwt-button"
          onClick={handleExample}
        >
          Load example
        </button>

        <button
          className="jwt-button"
          onClick={handleClear}
        >
          Clear
        </button>

      </div>

      <div className="jwt-panel">

        <div className="jwt-panel-header">
          <span>ENCODED TOKEN</span>
          <span>{token.length} characters</span>
        </div>

        <textarea
          className="jwt-token-input"
          value={token}
          onChange={(event) => {
            setToken(event.target.value)
            setResult(null)
            setMessage('')
            setCopyError(false)
          }}
          placeholder="Paste your JWT token here..."
          aria-label="Encoded JWT token"
          spellCheck={false}
          autoComplete="off"
        />

      </div>

      {result && !result.success && (
        <div className="jwt-status error" role="alert">
          ⚠ {result.error}
        </div>
      )}

      {result?.success && (
        <>

          <div className="jwt-info-grid">

            <div className="jwt-info-card">
              <span>ALGORITHM</span>
              <strong>{result.algorithm}</strong>
            </div>

            <div className="jwt-info-card">
              <span>EXPIRATION</span>

              <strong
                className={
                  result.isExpired
                    ? 'jwt-red'
                    : result.isExpired === false
                      ? 'jwt-green'
                      : ''
                }
              >
                {result.isExpired === null
                  ? 'Not specified'
                  : result.isExpired
                    ? 'Expired'
                    : 'Not expired'}
              </strong>
            </div>

            <div className="jwt-info-card">
              <span>NOT BEFORE</span>

              <strong
                className={
                  result.isNotYetValid ? 'jwt-red' : ''
                }
              >
                {result.isNotYetValid === null
                  ? 'Not specified'
                  : result.isNotYetValid
                    ? 'Too early'
                    : 'Time reached'}
              </strong>
            </div>

            <div className="jwt-info-card">
              <span>SIGNATURE</span>

              <strong className="jwt-yellow">
                {result.algorithm === 'none'
                  ? 'Unsigned'
                  : 'Unverified'}
              </strong>
            </div>

          </div>

          <div className="jwt-editors">

            <div className="jwt-panel">

              <div className="jwt-panel-header">
                <span className="jwt-header-color">
                  HEADER
                </span>

                <button
                  onClick={() =>
                    handleCopy(header, 'Header')
                  }
                >
                  Copy
                </button>
              </div>

              <pre className="jwt-output jwt-header-color">
                {header}
              </pre>

            </div>

            <div className="jwt-panel">

              <div className="jwt-panel-header">
                <span className="jwt-payload-color">
                  PAYLOAD
                </span>

                <button
                  onClick={() =>
                    handleCopy(payload, 'Payload')
                  }
                >
                  Copy
                </button>
              </div>

              <pre className="jwt-output jwt-payload-color">
                {payload}
              </pre>

            </div>

          </div>

          <div className="jwt-panel jwt-signature-panel">

            <div className="jwt-panel-header">
              <span className="jwt-signature-color">
                SIGNATURE
              </span>

              <button
                disabled={!result.signature}
                onClick={() =>
                  handleCopy(
                    result.signature,
                    'Signature'
                  )
                }
              >
                Copy
              </button>
            </div>

            <pre className="jwt-signature">
              {result.signature || 'No signature'}
            </pre>

          </div>

          <div className="jwt-panel jwt-dates">

            <div className="jwt-panel-header">
              <span>TOKEN TIMESTAMPS (UTC)</span>
            </div>

            <div className="jwt-date-row">
              <span>Issued at (iat)</span>
              <strong>
                {result.issuedAt || 'Not specified'}
              </strong>
            </div>

            <div className="jwt-date-row">
              <span>Expires at (exp)</span>
              <strong>
                {result.expiresAt || 'Not specified'}
              </strong>
            </div>

            <div className="jwt-date-row">
              <span>Not before (nbf)</span>
              <strong>
                {result.notBefore || 'Not specified'}
              </strong>
            </div>

          </div>

          <div className="jwt-status success" role="status">
            ✓ JWT decoded successfully. Signature not verified.
          </div>

        </>
      )}

      {message && (
        <div
          className={`jwt-status ${copyError ? 'error' : 'success'}`}
          role="status"
        >
          {message}
        </div>
      )}

      <div className="jwt-bottom-note">
        DevToolkit · JWT Decoder · v1.0.0
      </div>

    </section>
  )
}
