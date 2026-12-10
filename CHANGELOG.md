# Changelog

This file documents notable changes to DevToolkit.

The project follows Semantic Versioning for published releases.

## [Unreleased]

### Fixed

- Preserve full opacity during tool entrance animations.
- Preserve original text in side-by-side comparisons when
  ignoring case or whitespace.
- Replace the generic browser page title.

### Added

- Firefox and WebKit browser test projects.
- Automated accessibility checks for all ten tools.
- Text Diff regression tests.
- Additional JSON Formatter unit tests.
- CodeQL security analysis workflow.
- Page description and theme-color metadata.

### Changed

- Update GitHub Actions dependencies.
- Expand continuous integration to three browser engines.
- Update browser testing and security documentation.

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

[Unreleased]: https://github.com/TeodorVlad/devtoolkit/compare/v1.0.0...HEAD
