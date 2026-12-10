# Changelog

This file documents notable changes to DevToolkit.

The project intends to follow Semantic Versioning for
published releases.

## [Unreleased]

## [1.0.0] - 2026-12-10

### Added

- Ten browser-based developer utilities.
- JSON Formatter and Validator.
- JWT Decoder.
- Base64 Converter.
- Regex Tester.
- Hash Generator.
- UUID Generator.
- Timestamp Converter.
- Color Converter.
- Text Diff.
- URL Encoder and Query Builder.
- Searchable developer dashboard.
- Automated utility tests.
- Playwright browser tests.
- Automated dashboard accessibility checks.
- GitHub Actions continuous integration.
- GitHub Pages deployment workflow.
- Contributor and security documentation.

### Improved

- Lazy loading for all ten developer tools.
- Keyboard navigation and visible focus indicators.
- Accessible names calculated from card content.
- Dashboard color contrast.
- Reduced-motion support.
- Accessible loading and empty states.
- Local system fonts.
- Utility line coverage verified at 87.58%.

### Known limitations

- JWT decoding does not verify signatures.
- JSON number precision follows JavaScript behavior.
- Base64 conversion supports UTF-8 text.
- UUID v7 generation is not strictly monotonic.
- Browser automation currently targets Chromium.
- Automated accessibility testing does not establish full WCAG compliance.


### Added

- React and TypeScript application architecture.
- Responsive developer utility dashboard.
- Tool search and category navigation.
- JSON Formatter.
- JWT Decoder.
- Base64 Converter.
- Regex Tester.
- Hash Generator.
- UUID Generator.
- Timestamp Converter.
- Color Converter.
- Text Diff.
- URL Encoder.
- Clipboard functionality.
- File export functionality.
- Local browser-based utility processing.
- Vitest unit testing configuration.
- V8 coverage reporting configuration.
- Utility-level automated test suites.
- GitHub Actions continuous integration configuration.
- GitHub Pages deployment workflow.
- Dependabot configuration.
- Project architecture documentation.
- Tool reference documentation.
- Development guide.
- Project roadmap.
- Contribution guidelines.
- Security policy.
- Code of conduct.
- Issue and pull request templates.
- Code ownership configuration.

### Fixed

- UTF-8 encoding issues affecting dashboard icons.
- TypeScript compilation issues involving Node-specific
  APIs in JWT unit tests.

### Security

- Documented JWT signature verification limitations.
- Documented SHA-1 usage limitations.
- Added worker-based regular expression execution.
- Added security reporting guidance.


### Quality Improvements

- Added 22 automated tests for browser API interactions.
- Added clipboard and download behavior tests.
- Added mocked Web Worker lifecycle and timeout tests.
- Corrected lint tool documentation to reference Oxlint.
- Verified the expanded automated test suite.
- Verified utility line coverage: 87.58%.

### Pending


- Verify GitHub Actions workflows.
- Complete accessibility review.
- Complete security review.
- Complete performance review.
- Add browser integration tests.
- Verify public deployment.
- Publish the first stable release.

[Unreleased]: https://github.com/TeodorVlad/devtoolkit
