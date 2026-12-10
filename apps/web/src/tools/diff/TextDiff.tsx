import { useMemo, useState } from 'react'

import {
  compareTexts,
  createSideBySide,
  formatDiff,
  downloadDiff,
  getTextStats,
} from './diff.utils'

import type {
  DiffOptions,
  DiffResult,
  DiffLine,
} from './diff.utils'

import './TextDiff.css'

interface TextDiffProps {
  onBack: () => void
}

type ViewMode = 'unified' | 'split'

const originalExample = [
  'const project = {',
  '  name: "DevToolkit",',
  '  version: "0.1.0",',
  '  openSource: true,',
  '  tools: 8,',
  '  status: "development"',
  '}',
  '',
  'console.log(project)',
].join('\n')

const modifiedExample = [
  'const project = {',
  '  name: "DevToolkit",',
  '  version: "0.2.0",',
  '  openSource: true,',
  '  tools: 9,',
  '  privacyFirst: true,',
  '  status: "beta"',
  '}',
  '',
  'console.log(project)',
].join('\n')

const defaultOptions: DiffOptions = {
  ignoreCase: false,
  ignoreWhitespace: false,
  ignoreEmptyLines: false,
}

function SplitCell({
  line,
  side,
}: {
  line: DiffLine | null
  side: 'left' | 'right'
}) {
  if (!line) {
    return <div className="td-split-cell empty" />
  }

  return (
    <div className={`td-split-cell ${line.type}`}>

      <span className="td-line-number">
        {side === 'left'
          ? line.oldLine
          : line.newLine}
      </span>

      <span className="td-line-sign">
        {line.type === 'added'
          ? '+'
          : line.type === 'removed'
            ? '-'
            : ' '}
      </span>

      <code>{line.text || ' '}</code>

    </div>
  )
}

export default function TextDiff({
  onBack,
}: TextDiffProps) {
  const [original, setOriginal] = useState('')
  const [modified, setModified] = useState('')

  const [options, setOptions] =
    useState<DiffOptions>(defaultOptions)

  const [result, setResult] =
    useState<DiffResult | null>(null)

  const [view, setView] =
    useState<ViewMode>('split')

  const [changesOnly, setChangesOnly] =
    useState(false)

  const [wrapLines, setWrapLines] =
    useState(true)

  const [message, setMessage] = useState('')

  const [status, setStatus] =
    useState<'idle' | 'success' | 'error'>('idle')

  const originalStats = useMemo(
    () => getTextStats(original),
    [original]
  )

  const modifiedStats = useMemo(
    () => getTextStats(modified),
    [modified]
  )

  const visibleLines = useMemo(() => {
    if (!result) return []

    return changesOnly
      ? result.lines.filter(
          line => line.type !== 'equal'
        )
      : result.lines
  }, [result, changesOnly])

  const splitRows = useMemo(() => {
    if (!result) return []

    const rows = createSideBySide(result.lines)

    return changesOnly
      ? rows.filter(row =>
          row.left?.type !== 'equal' ||
          row.right?.type !== 'equal'
        )
      : rows
  }, [result, changesOnly])

  function resetResult() {
    setResult(null)
    setStatus('idle')
    setMessage('')
  }

  function handleCompare() {
    try {
      const compared = compareTexts(
        original,
        modified,
        options
      )

      setResult(compared)
      setStatus('success')

      setMessage(
        compared.identical
          ? 'No differences under the selected options.'
          : 'Text comparison completed successfully.'
      )
    } catch (error) {
      setResult(null)
      setStatus('error')

      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to compare texts.'
      )
    }
  }

  function handleExample() {
    setOriginal(originalExample)
    setModified(modifiedExample)
    setOptions(defaultOptions)
    resetResult()
  }

  function handleSwap() {
    setOriginal(modified)
    setModified(original)
    resetResult()
  }

  function handleClear() {
    setOriginal('')
    setModified('')
    resetResult()
  }

  function updateOption(
    option: keyof DiffOptions,
    value: boolean
  ) {
    setOptions(previous => ({
      ...previous,
      [option]: value,
    }))

    resetResult()
  }

  async function handleCopy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('success')
      setMessage('Copied to clipboard.')
    } catch {
      setStatus('error')
      setMessage('Unable to access the clipboard.')
    }
  }

  async function handleFile(
    file: File | undefined,
    target: 'original' | 'modified'
  ) {
    if (!file) return

    if (file.size > 2000000) {
      setStatus('error')
      setMessage('Maximum file size is 2 MB.')
      return
    }

    try {
      const text = await file.text()

      if (text.length > 500000) {
        throw new Error(
          'File exceeds the character limit.'
        )
      }

      if (text.includes('\u0000')) {
        throw new Error(
          'Binary files are not supported.'
        )
      }

      if (target === 'original') {
        setOriginal(text)
      } else {
        setModified(text)
      }

      resetResult()
    } catch (error) {
      setStatus('error')

      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to read file.'
      )
    }
  }

  return (
    <section className="td-tool">

      <button
        className="td-button"
        onClick={onBack}
      >
        &larr; Back to tools
      </button>

      <div className="td-header">

        <div className="td-icon">
          &#8644;
        </div>

        <div>
          <div className="td-label">
            DEVELOPER TOOLS / TEXT
          </div>

          <h1>Text Diff</h1>

          <p>
            Compare two texts and identify additions,
            removals and unchanged lines.
          </p>
        </div>

      </div>

      <div className="td-privacy">
        Local processing - your text and files are
        compared directly in your browser.
      </div>

      <div className="td-toolbar">

        <button
          className="td-button primary"
          onClick={handleCompare}
        >
          Compare texts
        </button>

        <button
          className="td-button"
          onClick={handleSwap}
        >
          &#8644; Swap texts
        </button>

        <button
          className="td-button"
          onClick={handleExample}
        >
          Load example
        </button>

        <button
          className="td-button"
          onClick={handleClear}
        >
          Clear all
        </button>

      </div>

      <div className="td-options">

        <span>COMPARISON OPTIONS</span>

        <label>
          <input
            type="checkbox"
            checked={options.ignoreCase}
            onChange={event =>
              updateOption(
                'ignoreCase',
                event.target.checked
              )
            }
          />
          Ignore case
        </label>

        <label>
          <input
            type="checkbox"
            checked={options.ignoreWhitespace}
            onChange={event =>
              updateOption(
                'ignoreWhitespace',
                event.target.checked
              )
            }
          />
          Ignore whitespace differences
        </label>

        <label>
          <input
            type="checkbox"
            checked={options.ignoreEmptyLines}
            onChange={event =>
              updateOption(
                'ignoreEmptyLines',
                event.target.checked
              )
            }
          />
          Ignore empty lines
        </label>

      </div>

      <div className="td-editors">

        <div className="td-panel">

          <div className="td-panel-header">

            <span>ORIGINAL TEXT</span>

            <div className="td-panel-actions">

              <label className="td-small-button">
                Open file

                <input
                  type="file"
                  className="td-file-input"
                  aria-label="Open original text file"
                  onChange={event => {
                    void handleFile(
                      event.target.files?.[0],
                      'original'
                    )

                    event.target.value = ''
                  }}
                />

              </label>

              <button
                className="td-small-button"
                onClick={() => handleCopy(original)}
                disabled={!original}
              >
                Copy
              </button>

            </div>

          </div>

          <textarea
            className="td-editor"
            value={original}
            onChange={event => {
              setOriginal(event.target.value)
              resetResult()
            }}
            placeholder="Paste your original text here..."
            aria-label="Original text"
            maxLength={500000}
            spellCheck={false}
          />

          <div className="td-editor-footer">
            <span>{originalStats.lines} lines</span>
            <span>{originalStats.words} words</span>
            <span>{originalStats.characters} chars</span>
            <span>{originalStats.bytes} B</span>
          </div>

        </div>

        <div className="td-panel">

          <div className="td-panel-header">

            <span>MODIFIED TEXT</span>

            <div className="td-panel-actions">

              <label className="td-small-button">
                Open file

                <input
                  type="file"
                  className="td-file-input"
                  aria-label="Open modified text file"
                  onChange={event => {
                    void handleFile(
                      event.target.files?.[0],
                      'modified'
                    )

                    event.target.value = ''
                  }}
                />

              </label>

              <button
                className="td-small-button"
                onClick={() => handleCopy(modified)}
                disabled={!modified}
              >
                Copy
              </button>

            </div>

          </div>

          <textarea
            className="td-editor"
            value={modified}
            onChange={event => {
              setModified(event.target.value)
              resetResult()
            }}
            placeholder="Paste your modified text here..."
            aria-label="Modified text"
            maxLength={500000}
            spellCheck={false}
          />

          <div className="td-editor-footer">
            <span>{modifiedStats.lines} lines</span>
            <span>{modifiedStats.words} words</span>
            <span>{modifiedStats.characters} chars</span>
            <span>{modifiedStats.bytes} B</span>
          </div>

        </div>

      </div>

      {status !== 'idle' && (

        <div
          className={`td-status ${status}`}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </div>

      )}

      {result && (

        <>

          <div className="td-section-heading">
            <h2>Comparison results</h2>
          </div>

          <div className="td-stats">

            <div className="td-stat added">
              <span>ADDED LINES</span>
              <strong>+{result.added}</strong>
            </div>

            <div className="td-stat removed">
              <span>REMOVED LINES</span>
              <strong>-{result.removed}</strong>
            </div>

            <div className="td-stat">
              <span>UNCHANGED</span>
              <strong>{result.unchanged}</strong>
            </div>

            <div className="td-stat">
              <span>SIMILARITY</span>
              <strong>{result.similarity}%</strong>
            </div>

          </div>

          <div className="td-similarity">

            <div className="td-similarity-heading">
              <span>Text similarity</span>
              <strong>{result.similarity}%</strong>
            </div>

            <div
              className="td-progress"
              role="progressbar"
              aria-label="Text similarity"
              aria-valuenow={result.similarity}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                style={{
                  width: `${result.similarity}%`,
                }}
              />
            </div>

          </div>

          <div className="td-result-toolbar">

            <div className="td-segmented">

              <button
                className={view === 'split' ? 'active' : ''}
                aria-pressed={view === 'split'}
                onClick={() => setView('split')}
              >
                Side by side
              </button>

              <button
                className={view === 'unified' ? 'active' : ''}
                aria-pressed={view === 'unified'}
                onClick={() => setView('unified')}
              >
                Unified
              </button>

            </div>

            <div className="td-view-options">

              <label>
                <input
                  type="checkbox"
                  checked={changesOnly}
                  onChange={event =>
                    setChangesOnly(event.target.checked)
                  }
                />
                Changes only
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={wrapLines}
                  onChange={event =>
                    setWrapLines(event.target.checked)
                  }
                />
                Wrap lines
              </label>

            </div>

          </div>

          <div className="td-panel">

            <div className="td-panel-header">

              <span>DIFF OUTPUT</span>

              <div className="td-panel-actions">

                <button
                  className="td-small-button"
                  onClick={() =>
                    handleCopy(formatDiff(result))
                  }
                >
                  Copy diff
                </button>

                <button
                  className="td-small-button"
                  onClick={() =>
                    downloadDiff(result, 'txt')
                  }
                >
                  Export TXT
                </button>

                <button
                  className="td-small-button"
                  onClick={() =>
                    downloadDiff(result, 'json')
                  }
                >
                  Export JSON
                </button>

              </div>

            </div>

            <div
              className={
                `td-output ${wrapLines ? 'wrap' : ''}`
              }
            >

              {visibleLines.length === 0 ? (

                <div className="td-empty">

                  <div>&#10003;</div>

                  <h3>No differences to display</h3>

                  <p>
                    There are no visible changes
                    under the selected options.
                  </p>

                </div>

              ) : view === 'unified' ? (

                <div className="td-unified">

                  {visibleLines.map((line, index) => (

                    <div
                      key={index}
                      className={`td-diff-line ${line.type}`}
                    >

                      <span className="td-line-number">
                        {line.oldLine ?? ''}
                      </span>

                      <span className="td-line-number">
                        {line.newLine ?? ''}
                      </span>

                      <span className="td-line-sign">
                        {line.type === 'added'
                          ? '+'
                          : line.type === 'removed'
                            ? '-'
                            : ' '}
                      </span>

                      <code>{line.text || ' '}</code>

                    </div>

                  ))}

                </div>

              ) : (

                <div className="td-split">

                  <div className="td-split-header">
                    <span>Original</span>
                    <span>Modified</span>
                  </div>

                  {splitRows.map((row, index) => (

                    <div
                      className="td-split-row"
                      key={index}
                    >

                      <SplitCell
                        line={row.left}
                        side="left"
                      />

                      <SplitCell
                        line={row.right}
                        side="right"
                      />

                    </div>

                  ))}

                </div>

              )}

            </div>

            <div className="td-legend">

              <span>
                <i className="added" />
                Added
              </span>

              <span>
                <i className="removed" />
                Removed
              </span>

              <span>
                <i className="equal" />
                Unchanged
              </span>

            </div>

          </div>

        </>

      )}

      <div className="td-info">

        <h3>About Text Diff</h3>

        <p>
          Text Diff uses a Longest Common Subsequence
          algorithm to compare text line by line.
        </p>

        <p>
          Similarity is calculated using the number
          of matching lines relative to the combined
          line count of both inputs.
        </p>

        <p>
          Comparison options affect which lines are
          considered equal. Line ending differences
          are normalized automatically.
        </p>

        <p>
          The TXT export is a human-readable comparison,
          not an executable Git patch.
        </p>

        <p>
          Input limits: 500,000 characters and 5,000
          lines per text, with a maximum of four million
          comparison matrix cells.
        </p>

      </div>

      <div className="td-footer">
        DevToolkit - Text Diff - v1.0.1
      </div>

    </section>
  )
}
