# Testing

DevToolkit uses Vitest, Playwright and axe-core.

## Utility testing

Run from apps/web:

- pnpm test
- pnpm test:watch
- pnpm test:coverage

Verified utility line coverage: 87.58%.

## Browser testing

- pnpm exec playwright install chromium
- pnpm build
- pnpm test:e2e
- pnpm test:e2e:report

The browser suite validates dashboard navigation,
tool loading, keyboard interaction, responsive navigation,
Text Diff and automated dashboard accessibility rules.

## Limitations

Coverage measures instrumented utility modules,
not the entire React interface.

Browser automation currently targets Chromium.

Automated accessibility checks do not replace
manual keyboard and screen reader testing.
