import { useState } from 'react'

import {
  convertColor,
  generatePalette,
  generateShades,
  randomColor,
  downloadColorPalette,
  getLuminance,
  hexToRgb,
} from './color.utils'

import type {
  ColorFormat,
  ColorResult,
} from './color.utils'

import './ColorConverter.css'

interface ColorConverterProps {
  onBack: () => void
}

type PaletteType =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'monochromatic'

const initialColor = '#A78BFA'

const examples = [
  '#A78BFA',
  '#6366F1',
  '#22C55E',
  '#F59E0B',
  '#EF4444',
  '#0EA5E9',
  '#EC4899',
  '#0C0C11',
]

export default function ColorConverter({
  onBack,
}: ColorConverterProps) {
  const [input, setInput] = useState(initialColor)

  const [format, setFormat] =
    useState<ColorFormat>('hex')

  const [result, setResult] =
    useState<ColorResult>(
      () => convertColor(initialColor, 'hex')
    )

  const [paletteType, setPaletteType] =
    useState<PaletteType>('analogous')

  const [message, setMessage] = useState('')

  const [status, setStatus] =
    useState<'idle' | 'success' | 'error'>('idle')

  const palette = generatePalette(
    result.hslValues,
    paletteType
  )

  const shades = generateShades(result.hslValues)

  function handleConvert() {
    try {
      setResult(convertColor(input, format))
      setStatus('success')
      setMessage('Color converted successfully.')
    } catch (error) {
      setStatus('error')

      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to convert color.'
      )
    }
  }

  function selectColor(color: string) {
    setInput(color)
    setFormat('hex')
    setResult(convertColor(color, 'hex'))
    setStatus('idle')
    setMessage('')
  }

  function changeFormat(value: ColorFormat) {
    setFormat(value)
    setInput(result[value])
    setStatus('idle')
    setMessage('')
  }

  async function handleCopy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('success')
      setMessage(`Copied: ${value}`)
    } catch {
      setStatus('error')
      setMessage('Unable to access the clipboard.')
    }
  }

  function getTextColor(color: string): string {
    return getLuminance(hexToRgb(color)) > 0.179
      ? '#000000'
      : '#FFFFFF'
  }

  const conversions = [
    ['HEX', result.hex],
    ['RGB', result.rgb],
    ['HSL', result.hsl],
    ['HSV', result.hsv],
    ['CMYK', result.cmyk],
  ]

  return (
    <section className="cc-tool">

      <button
        className="cc-button"
        onClick={onBack}
      >
        &larr; Back to tools
      </button>

      <div className="cc-header">

        <div className="cc-icon">
          &#9673;
        </div>

        <div>
          <div className="cc-label">
            DEVELOPER TOOLS / DESIGN
          </div>

          <h1>Color Converter</h1>

          <p>
            Convert colors, generate palettes and
            inspect accessibility contrast.
          </p>
        </div>

      </div>

      <div className="cc-privacy">
        Local processing - all color conversions
        happen in your browser.
      </div>

      <div className="cc-workspace">

        <div className="cc-panel">

          <div className="cc-panel-header">
            COLOR INPUT
          </div>

          <div className="cc-input-body">

            <label htmlFor="cc-format">
              INPUT FORMAT
            </label>

            <select
              id="cc-format"
              value={format}
              onChange={event =>
                changeFormat(
                  event.target.value as ColorFormat
                )
              }
            >
              <option value="hex">HEX</option>
              <option value="rgb">RGB</option>
              <option value="hsl">HSL</option>
            </select>

            <label htmlFor="cc-value">
              COLOR VALUE
            </label>

            <div className="cc-input-row">

              <input
                type="color"
                value={result.hex.toLowerCase()}
                aria-label="Color picker"
                onChange={event =>
                  selectColor(event.target.value)
                }
              />

              <input
                id="cc-value"
                className="cc-text-input"
                value={input}
                onChange={event => {
                  setInput(event.target.value)
                  setStatus('idle')
                  setMessage('')
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    handleConvert()
                  }
                }}
                spellCheck={false}
                placeholder={
                  format === 'hex'
                    ? '#A78BFA'
                    : format === 'rgb'
                      ? '167, 139, 250'
                      : '255, 92%, 76%'
                }
              />

            </div>

            <div className="cc-toolbar">

              <button
                className="cc-button primary"
                onClick={handleConvert}
              >
                Convert
              </button>

              <button
                className="cc-button"
                onClick={() =>
                  selectColor(randomColor())
                }
              >
                Random color
              </button>

              <button
                className="cc-button"
                onClick={() =>
                  selectColor(initialColor)
                }
              >
                Reset
              </button>

            </div>

            <label>QUICK COLORS</label>

            <div className="cc-examples">

              {examples.map(color => (

                <button
                  key={color}
                  className="cc-example"
                  style={{ backgroundColor: color }}
                  title={color}
                  aria-label={`Select ${color}`}
                  onClick={() => selectColor(color)}
                />

              ))}

            </div>

          </div>

        </div>

        <div className="cc-panel">

          <div className="cc-panel-header">
            COLOR PREVIEW
          </div>

          <div
            className="cc-preview"
            style={{
              backgroundColor: result.hex,
              color: result.textColor,
            }}
          >

            <span>SELECTED COLOR</span>

            <strong>{result.hex}</strong>

            <p>Aa Bb Cc 123</p>

            <button
              onClick={() =>
                handleCopy(result.hex)
              }
              style={{
                color: result.textColor,
                borderColor: result.textColor,
              }}
            >
              Copy HEX
            </button>

          </div>

        </div>

      </div>

      <div className="cc-section-heading">

        <h2>Color formats</h2>

        <button
          className="cc-button"
          onClick={() =>
            handleCopy(
              conversions
                .map(([name, value]) =>
                  `${name}: ${value}`
                )
                .join('\n')
            )
          }
        >
          Copy all
        </button>

      </div>

      <div className="cc-conversions">

        {conversions.map(([name, value]) => (

          <div
            className="cc-conversion"
            key={name}
          >

            <div>
              <span>{name}</span>
              <code>{value}</code>
            </div>

            <button
              className="cc-copy"
              onClick={() => handleCopy(value)}
            >
              Copy
            </button>

          </div>

        ))}

      </div>

      {status !== 'idle' && (

        <div
          className={`cc-status ${status}`}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </div>

      )}

      <div className="cc-section-heading">
        <h2>Color palettes</h2>
      </div>

      <div className="cc-panel">

        <div className="cc-panel-header">

          COLOR HARMONY

          <select
            value={paletteType}
            aria-label="Color harmony"
            onChange={event =>
              setPaletteType(
                event.target.value as PaletteType
              )
            }
          >
            <option value="analogous">
              Analogous
            </option>

            <option value="complementary">
              Complementary
            </option>

            <option value="triadic">
              Triadic
            </option>

            <option value="monochromatic">
              Monochromatic
            </option>
          </select>

        </div>

        <div className="cc-palette">

          {palette.map((color, index) => (

            <button
              key={`${index}-${color}`}
              className="cc-palette-color"
              style={{
                backgroundColor: color,
                color: getTextColor(color),
              }}
              onClick={() => handleCopy(color)}
              title={`Copy ${color}`}
            >
              <strong>{color}</strong>
              <span>Click to copy</span>
            </button>

          ))}

        </div>

        <div className="cc-panel-actions">

          <button
            className="cc-button"
            onClick={() =>
              handleCopy(palette.join(', '))
            }
          >
            Copy palette
          </button>

          <button
            className="cc-button primary"
            onClick={() =>
              downloadColorPalette(palette)
            }
          >
            Export CSS
          </button>

        </div>

      </div>

      <div className="cc-section-heading">
        <h2>Tints and shades</h2>
      </div>

      <div className="cc-shades">

        {shades.map((color, index) => (

          <button
            key={index}
            style={{
              backgroundColor: color,
              color: getTextColor(color),
            }}
            onClick={() => handleCopy(color)}
            title={`Copy ${color}`}
          >
            <span>{(index + 1) * 100}</span>
            <strong>{color}</strong>
          </button>

        ))}

      </div>

      <div className="cc-section-heading">
        <h2>Accessibility contrast</h2>
      </div>

      <div className="cc-contrast-grid">

        {[
          {
            name: 'White text',
            color: '#FFFFFF',
            ratio: result.contrastWhite,
          },
          {
            name: 'Black text',
            color: '#000000',
            ratio: result.contrastBlack,
          },
        ].map(item => (

          <div
            className="cc-panel"
            key={item.name}
          >

            <div className="cc-panel-header">
              {item.name.toUpperCase()}
            </div>

            <div
              className="cc-contrast-preview"
              style={{ backgroundColor: result.hex }}
              role="img"
              aria-label={`${item.name} on ${result.hex}. Contrast ratio ${item.ratio.toFixed(2)} to 1. ${item.ratio >= 4.5 ? 'Passes' : 'Fails'} WCAG AA normal text contrast.`}
            >
              <svg
                className="cc-contrast-sample"
                viewBox="0 0 280 120"
                width="280"
                height="120"
                aria-hidden="true"
                focusable="false"
              >
                <text
                  x="140"
                  y="58"
                  textAnchor="middle"
                  fontSize="48"
                  fontWeight="700"
                  fill={item.color}
                >
                  Aa
                </text>
                <text
                  x="140"
                  y="94"
                  textAnchor="middle"
                  fontSize="13"
                  fill={item.color}
                >
                  Sample text preview
                </text>
              </svg>
            </div>

            <div className="cc-contrast-body">

              <span>CONTRAST RATIO</span>

              <strong>
                {item.ratio.toFixed(2)}:1
              </strong>

              <div className="cc-checks">

                {[
                  ['AA Normal text', 4.5],
                  ['AA Large text', 3],
                  ['AAA Normal text', 7],
                  ['AAA Large text', 4.5],
                ].map(([label, threshold]) => {

                  const passes =
                    item.ratio >= Number(threshold)

                  return (

                    <div
                      className="cc-check"
                      key={label}
                    >

                      <span>{label}</span>

                      <span
                        className={
                          passes
                            ? 'cc-pass'
                            : 'cc-fail'
                        }
                      >
                        {passes ? 'PASS' : 'FAIL'}
                      </span>

                    </div>

                  )
                })}

              </div>

            </div>

          </div>

        ))}

      </div>

      <div className="cc-info">

        <h3>About color formats</h3>

        <p>
          HEX and RGB represent colors using red,
          green and blue channels. HSL uses hue,
          saturation and lightness.
        </p>

        <p>
          HSV uses hue, saturation and value.
          CMYK represents cyan, magenta, yellow
          and black for printing workflows.
        </p>

        <p>
          CMYK conversion is approximate and does not
          account for printer-specific color profiles.
        </p>

        <p>
          Contrast checks use WCAG 2.x contrast ratio
          thresholds. Passing a contrast check alone
          does not establish full accessibility compliance.
        </p>

      </div>

      <div className="cc-footer">
        DevToolkit - Color Converter - v1.0.1
      </div>

    </section>
  )
}
