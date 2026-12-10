import { useState } from 'react'
import { runRegex } from './regex.utils'
import type { RegexResult } from './regex.utils'
import './RegexTester.css'

interface RegexTesterProps {
  onBack: () => void
}

const flagOptions = [
  { flag: 'g', label: 'Global' },
  { flag: 'i', label: 'Ignore case' },
  { flag: 'm', label: 'Multiline' },
  { flag: 's', label: 'Dot all' },
  { flag: 'u', label: 'Unicode' },
  { flag: 'y', label: 'Sticky' },
]

const examples = [
  {
    name: 'Email addresses',
    pattern: '[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}',
    text: 'Contact hello@example.com or admin@devtoolkit.dev',
    flags: 'g',
  },
  {
    name: 'Numbers',
    pattern: '\\d+',
    text: 'There are 42 tools, 100 users and 2026 downloads.',
    flags: 'g',
  },
  {
    name: 'URLs',
    pattern: 'https?://[^\\s]+',
    text: 'Visit https://github.com and https://example.com',
    flags: 'g',
  },
  {
    name: 'Capture groups',
    pattern: '(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})',
    text: 'Release: 2026-12-10\nNext release: 2027-01-15',
    flags: 'g',
  },
  {
    name: 'HEX colors',
    pattern: '#(?:[0-9a-f]{6}|[0-9a-f]{3})\\b',
    text: 'Purple: #a78bfa\nDark: #0c0c11\nWhite: #fff',
    flags: 'gi',
  },
]

export default function RegexTester({
  onBack,
}: RegexTesterProps) {
  const [pattern, setPattern] = useState('')
  const [text, setText] = useState('')
  const [flags, setFlags] = useState('g')
  const [result, setResult] = useState<RegexResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  function resetResult() {
    setResult(null)
    setMessage('')
  }

  function toggleFlag(flag: string) {
    setFlags(previous =>
      previous.includes(flag)
        ? previous.replace(flag, '')
        : previous + flag
    )

    resetResult()
  }

  async function handleTest() {
    setLoading(true)
    setMessage('')
    setResult(null)

    try {
      setResult(await runRegex(pattern, flags, text))
    } catch {
      setResult({
        success: false,
        matches: [],
        truncated: false,
        error: 'Unable to start the regex worker.',
      })
    } finally {
      setLoading(false)
    }
  }

  function handleClear() {
    setPattern('')
    setText('')
    setFlags('g')
    resetResult()
  }

  function loadExample(index: number) {
    const example = examples[index]

    if (!example) return

    setPattern(example.pattern)
    setText(example.text)
    setFlags(example.flags)
    resetResult()
  }

  async function handleCopy() {
    if (!result?.success) return

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(result.matches, null, 2)
      )
      setMessage('Matches copied to clipboard.')
    } catch {
      setMessage('Unable to access the clipboard.')
    }
  }

  function renderHighlights() {
    if (!result?.success) return text

    const parts = []
    let cursor = 0

    result.matches.forEach((match, index) => {
      parts.push(text.slice(cursor, match.index))

      parts.push(
        <mark key={index}>
          {match.value || '\u200B'}
        </mark>
      )

      cursor = match.end
    })

    parts.push(text.slice(cursor))
    return parts
  }

  return (
    <section className="rx-tool">

      <button className="rx-button" onClick={onBack}>
        &larr; Back to tools
      </button>

      <div className="rx-header">
        <div className="rx-icon">.*</div>
        <div>
          <div className="rx-label">
            DEVELOPER TOOLS / TEXT
          </div>
          <h1>Regex Tester</h1>
          <p>Build, test and inspect regular expressions.</p>
        </div>
      </div>

      <div className="rx-privacy">
        Local processing - expressions run in your browser.
      </div>

      <fieldset disabled={loading} className="rx-fieldset">

        <div className="rx-panel">
          <div className="rx-panel-header">
            REGULAR EXPRESSION
          </div>

          <div className="rx-expression">
            <span>/</span>
            <input
              value={pattern}
              onChange={event => {
                setPattern(event.target.value)
                resetResult()
              }}
              placeholder="Enter your regex pattern..."
              aria-label="Regular expression"
              spellCheck={false}
            />
            <span>/{flags}</span>
          </div>
        </div>

        <div className="rx-flags">
          {flagOptions.map(option => (
            <button
              key={option.flag}
              className={
                'rx-flag ' +
                (flags.includes(option.flag) ? 'active' : '')
              }
              aria-pressed={flags.includes(option.flag)}
              onClick={() => toggleFlag(option.flag)}
            >
              <strong>{option.flag}</strong>
              {option.label}
            </button>
          ))}
        </div>

        <div className="rx-toolbar">

          <button
            className="rx-button primary"
            onClick={handleTest}
          >
            {loading ? 'Testing...' : 'Test expression'}
          </button>

          <select
            value=""
            aria-label="Load example"
            onChange={event => {
              if (event.target.value !== '') {
                loadExample(Number(event.target.value))
              }
            }}
          >
            <option value="">Load example</option>
            {examples.map((example, index) => (
              <option key={index} value={index}>
                {example.name}
              </option>
            ))}
          </select>

          <button
            className="rx-button"
            onClick={handleClear}
          >
            Clear
          </button>

        </div>

        <div className="rx-editors">

          <div className="rx-panel">
            <div className="rx-panel-header">
              TEST STRING
            </div>

            <textarea
              value={text}
              onChange={event => {
                setText(event.target.value)
                resetResult()
              }}
              placeholder="Enter text to test..."
              aria-label="Test string"
              spellCheck={false}
            />

            <div className="rx-panel-footer">
              {text.length} characters
            </div>
          </div>

          <div className="rx-panel">
            <div className="rx-panel-header">
              HIGHLIGHTED MATCHES
            </div>

            <pre className="rx-preview">
              {renderHighlights()}
            </pre>

            <div className="rx-panel-footer">
              {result?.matches.length ?? 0} matches
            </div>
          </div>

        </div>

      </fieldset>

      {loading && (
        <div className="rx-status" role="status">
          Testing regular expression...
        </div>
      )}

      {result && !result.success && (
        <div className="rx-status error" role="alert">
          {result.error}
        </div>
      )}

      {result?.success && (
        <>
          <div className="rx-stats">

            <div>
              <span>MATCHES</span>
              <strong>{result.matches.length}</strong>
            </div>

            <div>
              <span>FLAGS</span>
              <strong>{flags || 'None'}</strong>
            </div>

            <div>
              <span>STATUS</span>
              <strong>
                {result.truncated ? 'Limited' : 'Complete'}
              </strong>
            </div>

          </div>

          <div className="rx-panel rx-results">

            <div className="rx-panel-header">
              MATCH DETAILS

              <button
                className="rx-button"
                onClick={handleCopy}
              >
                Copy JSON
              </button>
            </div>

            {result.matches.length === 0 && (
              <p className="rx-empty">No matches found.</p>
            )}

            {result.matches.map((match, index) => (
              <div className="rx-match" key={index}>

                <div className="rx-match-heading">
                  <strong>Match {index + 1}</strong>
                  <span>
                    Index {match.index} - {match.end}
                  </span>
                </div>

                <code>
                  {match.value || '(empty match)'}
                </code>

                {match.groups.map((group, groupIndex) => (
                  <div className="rx-group" key={groupIndex}>
                    Group {groupIndex + 1}: {group ?? '(unmatched)'}
                  </div>
                ))}

                {Object.entries(match.namedGroups).map(
                  ([name, value]) => (
                    <div className="rx-group" key={name}>
                      {name}: {value ?? '(unmatched)'}
                    </div>
                  )
                )}

              </div>
            ))}

          </div>

          <div className="rx-status success" role="status">
            {result.truncated
              ? 'Showing the first 1000 matches.'
              : `Found ${result.matches.length} matches.`}
          </div>
        </>
      )}

      {message && (
        <div className="rx-status" role="status">
          {message}
        </div>
      )}

      <div className="rx-panel rx-reference">

        <div className="rx-panel-header">
          REGEX QUICK REFERENCE
        </div>

        {[
          ['.', 'Any character except line breaks'],
          ['\\d', 'Digit'],
          ['\\w', 'Word character'],
          ['\\s', 'Whitespace'],
          ['*', 'Zero or more'],
          ['+', 'One or more'],
          ['?', 'Zero or one'],
          ['^', 'Start of input or line'],
          ['$', 'End of input or line'],
          ['(abc)', 'Capture group'],
          ['[abc]', 'Character class'],
          ['a|b', 'Alternation'],
        ].map(([symbol, description]) => (
          <div className="rx-reference-row" key={symbol}>
            <code>{symbol}</code>
            <span>{description}</span>
          </div>
        ))}

      </div>

      <div className="rx-footer">
        DevToolkit - Regex Tester - v1.0.1
      </div>

    </section>
  )
}
