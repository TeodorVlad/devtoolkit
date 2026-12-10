<div align="center">

# DevToolkit

### Everything you need. Nothing you don't.

A privacy-focused, open-source collection of developer utilities
built with React, TypeScript and Vite.

[![License: MIT](https://img.shields.io/badge/License-MIT-a78bfa.svg)](LICENSE)
[![CI](https://github.com/TeodorVlad/devtoolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/TeodorVlad/devtoolkit/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tools](https://img.shields.io/badge/Developer%20Tools-10-a78bfa)

[Features](#features) |
[Getting Started](#getting-started) |
[Documentation](#documentation) |
[Contributing](#contributing)

</div>

---

## Overview

DevToolkit brings commonly used developer utilities into a single,
modern web application.

Instead of switching between multiple websites, developers can format
data, inspect tokens, test regular expressions, generate hashes and
perform everyday conversions from one interface.

The application processes tool input locally in the browser.

## Features

- Ten integrated developer utilities.
- Local browser-based data processing.
- Dark interface with responsive layouts.
- Searchable tool dashboard.
- Category-based navigation.
- Clipboard and file export functionality.
- TypeScript-based utility implementations.
- Automated unit testing with Vitest.
- GitHub Actions workflow configuration.

## Available Tools

| Tool | Category | Description |
| --- | --- | --- |
| JSON Formatter | Data | Format, minify and validate JSON |
| JWT Decoder | Security | Inspect JWT headers, payloads and timestamps |
| Base64 Converter | Encoding | Encode and decode UTF-8 text |
| Regex Tester | Text | Test expressions and inspect capture groups |
| Hash Generator | Security | Generate SHA-1, SHA-256, SHA-384 and SHA-512 hashes |
| UUID Generator | Data | Generate and validate UUID v4 and v7 |
| Timestamp Converter | Data | Convert Unix timestamps and dates |
| Color Converter | Design | Convert colors and inspect contrast ratios |
| Text Diff | Text | Compare text using line-based differences |
| URL Encoder | Encoding | Encode URLs and manage query parameters |

## Privacy

DevToolkit is designed around local processing.

- Tool inputs are processed inside the browser.
- No application backend is required.
- No account is required to use the tools.
- Cryptographic operations use the Web Crypto API.
- Regular expression execution uses a Web Worker.

The application uses local system fonts. Hosting and initial asset loading
require network access. Local processing does not imply offline support.

Avoid entering sensitive information into environments you do not trust.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React | User interface |
| TypeScript | Typed application logic |
| Vite | Development server and production builds |
| CSS | Styling and responsive layouts |
| Vitest | Unit testing |
| V8 Coverage | Test coverage reporting |
| Oxlint | Static code analysis |
| Web Crypto API | Hashing and random values |
| Web Workers | Background regular expression execution |
| GitHub Actions | Continuous integration and deployment |

## Getting Started

### Prerequisites

- Git
- Node.js 26
- pnpm 12

### Installation

Clone the repository:

```bash
git clone https://github.com/TeodorVlad/devtoolkit.git
cd devtoolkit/apps/web
```

Install dependencies:

```bash
pnpm install --frozen-lockfile
```

Start the development server:

```bash
pnpm dev
```

Open the local address displayed by Vite.

### Run from the repository root

```bash
pnpm --dir apps/web dev
```

### Production Build

```bash
pnpm build
```

Preview the production build:

```bash
pnpm preview
```

## Available Commands

Run these commands from `apps/web`.

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm preview` | Preview the production build |
| `pnpm lint` | Run Oxlint |
| `pnpm test` | Run automated unit tests |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm test:coverage` | Generate a coverage report |

## Project Structure

```text
devtoolkit/
|-- .github/
|   |-- workflows/
|   |   |-- ci.yml
|   |   `-- deploy.yml
|   `-- dependabot.yml
|-- apps/
|   `-- web/
|       |-- public/
|       |-- src/
|       |   |-- tools/
|       |   |   |-- base64/
|       |   |   |-- color/
|       |   |   |-- diff/
|       |   |   |-- hash/
|       |   |   |-- json/
|       |   |   |-- jwt/
|       |   |   |-- regex/
|       |   |   |-- timestamp/
|       |   |   |-- url/
|       |   |   `-- uuid/
|       |   |-- tests/
|       |   |-- App.tsx
|       |   |-- App.css
|       |   `-- index.css
|       |-- package.json
|       |-- pnpm-lock.yaml
|       `-- vitest.config.ts
|-- docs/
|-- LICENSE
`-- README.md
```

## Testing

DevToolkit uses Vitest to test its utility implementations.

```bash
pnpm test
```

Generate a coverage report:

```bash
pnpm test:coverage
```

The HTML coverage report is generated at:

```text
apps/web/coverage/index.html
```

Unit test coverage does not represent complete browser or
end-to-end application coverage.

## Continuous Integration

The GitHub Actions configuration defines checks for:

- Dependency installation.
- TypeScript compilation.
- Oxlint validation.
- Unit tests.
- Coverage reporting.
- Production builds.

A separate manually triggered workflow is provided for GitHub Pages.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Tool Reference](docs/TOOLS.md)
- [Development Guide](docs/DEVELOPMENT.md)
- [Project Roadmap](docs/ROADMAP.md)

## Known Limitations

- JWT decoding does not verify signatures.
- JSON formatting uses JavaScript numeric representation.
- Base64 conversion is intended for UTF-8 text.
- SHA-1 is included for legacy compatibility.
- Hash generation is not password hashing.
- UUID v7 generation is not strictly monotonic within a millisecond.
- Color conversion does not use ICC color profiles.
- Text comparison is line-based and subject to input limits.
- Timestamp conversion uses JavaScript Date for calendar operations.
- Browser integration and end-to-end testing remain areas for improvement.

## Community and Project Policies

- [Contributing Guidelines](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Support](SUPPORT.md)

## Contributing

Contributions, bug reports and feature suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Add or update relevant tests.
5. Run the available quality checks.
6. Open a pull request.

Please keep changes focused and include enough information
for maintainers to reproduce reported issues.

## License

DevToolkit is distributed under the MIT License.

See [LICENSE](LICENSE) for details.

## Author

**Teodor Vlad**

[GitHub](https://github.com/TeodorVlad)

---

<div align="center">

Built for developers.

Open source. Local processing. Developer focused.

</div>

## Browser testing

DevToolkit uses Playwright and axe-core to validate
the production application in Chromium, Firefox and WebKit.

Run from `apps/web`:

- `pnpm exec playwright install chromium firefox webkit`
- `pnpm build`
- `pnpm test:e2e`
- `pnpm test:e2e:report`

Browser tests cover dashboard navigation, all ten tool
entry points, keyboard interaction, responsive navigation,
Text Diff, external font requests and automated dashboard and tool
accessibility checks.

Automated accessibility testing does not establish
complete WCAG compliance.

## Live application

- Application: https://teodorvlad.github.io/devtoolkit/
- Source code: https://github.com/TeodorVlad/devtoolkit
- Releases: https://github.com/TeodorVlad/devtoolkit/releases
