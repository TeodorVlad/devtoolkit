
import { lazy, Suspense, useEffect, useRef, useMemo, useState } from 'react'
import './App.css'












const UrlEncoder = lazy(() => import('./tools/url/UrlEncoder'))
const TextDiff = lazy(() => import('./tools/diff/TextDiff'))
const ColorConverter = lazy(() => import('./tools/color/ColorConverter'))
const TimestampConverter = lazy(() => import('./tools/timestamp/TimestampConverter'))
const UuidGenerator = lazy(() => import('./tools/uuid/UuidGenerator'))
const HashGenerator = lazy(() => import('./tools/hash/HashGenerator'))
const RegexTester = lazy(() => import('./tools/regex/RegexTester'))
const JsonFormatter = lazy(() => import('./tools/json/JsonFormatter'))
const JwtDecoder = lazy(() => import('./tools/jwt/JwtDecoder'))
const Base64Converter = lazy(() => import('./tools/base64/Base64Converter'))

const tools = [
  {
    name: 'JSON Formatter',
    description: 'Format, validate and inspect JSON data.',
    category: 'Data',
    icon: '{ }',
    tag: 'Popular',
  },
  {
    name: 'JWT Decoder',
    description: 'Decode and inspect JSON Web Tokens.',
    category: 'Security',
    icon: '◈',
    tag: 'Security',
  },
  {
    name: 'Base64 Converter',
    description: 'Encode and decode Base64 strings.',
    category: 'Encoding',
    icon: '64',
    tag: 'Utility',
  },
  {
    name: 'Regex Tester',
    description: 'Build and test regular expressions.',
    category: 'Text',
    icon: '.*',
    tag: 'Developer',
  },
  {
    name: 'Hash Generator',
    description: 'Generate SHA-256 and SHA-512 hashes.',
    category: 'Security',
    icon: '#',
    tag: 'Security',
  },
  {
    name: 'UUID Generator',
    description: 'Generate unique identifiers instantly.',
    category: 'Data',
    icon: '⌗',
    tag: 'Utility',
  },
  {
    name: 'Timestamp Converter',
    description: 'Convert Unix timestamps into dates.',
    category: 'Data',
    icon: '◷',
    tag: 'Utility',
  },
  {
    name: 'Color Converter',
    description: 'Convert HEX, RGB and HSL colors.',
    category: 'Design',
    icon: '◉',
    tag: 'Design',
  },
  {
    name: 'Text Diff',
    description: 'Compare text and identify differences.',
    category: 'Text',
    icon: '⇄',
    tag: 'Developer',
  },
  {
    name: 'URL Encoder',
    description: 'Encode and decode URL components.',
    category: 'Encoding',
    icon: '↗',
    tag: 'Utility',
  },
]

const categories = [
  'All tools',
  'Data',
  'Security',
  'Encoding',
  'Text',
  'Design',
]

const toolComponents = {
  'JSON Formatter': JsonFormatter,
  'JWT Decoder': JwtDecoder,
  'Base64 Converter': Base64Converter,
  'Regex Tester': RegexTester,
  'Hash Generator': HashGenerator,
  'UUID Generator': UuidGenerator,
  'Timestamp Converter': TimestampConverter,
  'Color Converter': ColorConverter,
  'Text Diff': TextDiff,
  'URL Encoder': UrlEncoder,
}

type AvailableTool = keyof typeof toolComponents

function isToolAvailable(
  name: string
): name is AvailableTool {
  return Object.prototype.hasOwnProperty.call(
    toolComponents,
    name
  )
}

function App() {
  const mainRef = useRef<HTMLElement>(null)
  const previousTool = useRef<AvailableTool | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All tools')

  const [activeTool, setActiveTool] =
    useState<AvailableTool | null>(null)

  useEffect(() => {
    if (previousTool.current !== activeTool) {
      mainRef.current?.focus({ preventScroll: true })
      previousTool.current = activeTool
    }
  }, [activeTool])

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesSearch =
        `${tool.name} ${tool.description}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesCategory =
        category === 'All tools' ||
        tool.category === category

      return matchesSearch && matchesCategory
    })
  }, [search, category])

  function openTool(toolName: string) {
    if (isToolAvailable(toolName)) {
      setActiveTool(toolName)
      window.scrollTo(0, 0)
    }
  }

  function goHome() {
    setActiveTool(null)
    setCategory('All tools')
    setSearch('')
    window.scrollTo(0, 0)
  }

  function closeTool() {
    setActiveTool(null)
    window.scrollTo(0, 0)
  }

  const ActiveToolComponent = activeTool
    ? toolComponents[activeTool]
    : null

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        tabIndex={0}
        onClick={(event) => {
          event.preventDefault()
          mainRef.current?.focus()
          mainRef.current?.scrollIntoView({
            block: 'start',
          })
        }}
      >
        Skip to main content
      </a>

      <aside className="sidebar">

        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault()
            goHome()
          }}
        >
          <span className="brand-mark">D</span>

          <span>
            dev<span className="brand-light">toolkit</span>
          </span>
        </a>

        <div className="sidebar-label">
          WORKSPACE
        </div>

        <nav aria-label="Tool categories">
          {categories.map((item) => (
            <button
              key={item}
              aria-pressed={category === item}
              className={`nav-item ${category === item ? 'active' : ''}`}
              onClick={() => {
                setCategory(item)
                closeTool()
              }}
            >
              <span className="nav-icon" aria-hidden="true">
                {item === 'All tools' ? '▦' : '◇'}
              </span>

              {item}

              {item === 'All tools' && (
                <span className="nav-count">
                  {tools.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>Stable release</span>
          <div className="version">v1.0.1</div>
        </div>

      </aside>

      <main id="main-content" ref={mainRef} tabIndex={-1} className="main-content">

        {ActiveToolComponent ? (

          <Suspense fallback={
            <div className="tool-loading" role="status">
              Loading developer tool...
            </div>
          }>
            <ActiveToolComponent onBack={closeTool} />
          </Suspense>

        ) : (

          <>

            <header className="topbar">

              <span className="breadcrumb">
                Workspace / <strong>Dashboard</strong>
              </span>

              <a
                className="github-link"
                href="https://github.com/TeodorVlad/devtoolkit"
                target="_blank"
                rel="noreferrer"
              >
                ↗ GitHub
              </a>

            </header>

            <section className="hero">

              <div className="eyebrow">
                <span /> DEVELOPER WORKSPACE
              </div>

              <h1>
                Everything you need.
                <br />
                <span>Nothing you don't.</span>
              </h1>

              <p>
                A collection of powerful, privacy-first tools
                built for developers.
              </p>

              <div className="search-box">

                <span>⌕</span>

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search developer tools..."
                  aria-label="Search developer tools"
                />

                <kbd>SEARCH</kbd>

              </div>

            </section>

            <section className="tools-section">

              <div className="section-heading">

                <div>

                  <div className="eyebrow">
                    YOUR TOOLBOX
                  </div>

                  <h2>
                    Explore tools{' '}
                    <span className="tool-total" aria-live="polite" aria-atomic="true">
                      {filteredTools.length}
                    </span>
                  </h2>

                </div>

                <span className="section-note">
                  Free. Open source. Privacy-first.
                </span>

              </div>

              <div className="tool-grid">

                {filteredTools.map((tool, index) => {

                  const isAvailable =
                    isToolAvailable(tool.name)

                  return (

                    <article
                      className="tool-card"
                      key={tool.name}

                      style={{
                        animationDelay: `${index * 35}ms`,
                        cursor: isAvailable
                          ? 'pointer'
                          : 'default',
                      }}
                      onClick={() => openTool(tool.name)}
                      tabIndex={isAvailable ? 0 : undefined}
                      role={isAvailable ? 'button' : undefined}
                      onKeyDown={(event) => {
                        if (
                          isAvailable &&
                          (event.key === 'Enter' ||
                            event.key === ' ')
                        ) {
                          event.preventDefault()
                          openTool(tool.name)
                        }
                      }}
                    >

                      <div className="card-top">

                        <div className="tool-icon" aria-hidden="true">
                          {tool.icon}
                        </div>

                        <span className="tool-tag">
                          {isAvailable
                            ? tool.tag
                            : 'Coming soon'}
                        </span>

                      </div>

                      <h3>{tool.name}</h3>

                      <p>{tool.description}</p>

                      <div className="card-footer">

                        <span>{tool.category}</span>

                        <span className="card-arrow" aria-hidden="true">
                          {isAvailable ? '↗' : '—'}
                        </span>

                      </div>

                    </article>

                  )
                })}

              </div>

              {filteredTools.length === 0 && (

                <div className="empty-state" role="status">

                  <span>⌕</span>

                  <h3>No tools found</h3>

                  <p>Try another search or category.</p>

                  <button
                    onClick={() => {
                      setSearch('')
                      setCategory('All tools')
                    }}
                  >
                    Clear filters
                  </button>

                </div>

              )}

            </section>

            <footer>

              <span>DEVTOOLKIT © 2026</span>

              <span>
                Built for developers, by developers.
              </span>

            </footer>

          </>

        )}

      </main>

    </div>
  )
}

export default App
