# Development Guide

## Environment

The project is developed using:

- Node.js 26.
- pnpm 12.
- Git.
- A TypeScript-compatible editor.

## Setup

```bash
git clone https://github.com/TeodorVlad/devtoolkit.git
cd devtoolkit/apps/web
pnpm install --frozen-lockfile
pnpm dev
```

## Development Workflow

Create a dedicated branch for your changes:

```bash
git switch -c feature/example
```

Implement changes and run:

```bash
pnpm lint
pnpm test
pnpm test:coverage
pnpm build
```

## Adding a Tool

1. Create a directory inside `src/tools`.
2. Implement the utility functions.
3. Create a React component.
4. Add component styles.
5. Register the component in `App.tsx`.
6. Add the tool to the dashboard metadata.
7. Create unit tests inside `src/tests`.
8. Update the tool reference and README.

## Coding Guidelines

- Prefer explicit TypeScript types.
- Keep utility functions focused.
- Separate presentation from processing logic.
- Validate user input.
- Handle errors explicitly.
- Avoid unnecessary dependencies.
- Keep sensitive input processing local.
- Use accessible controls and labels.
- Maintain responsive layouts.
- Write meaningful tests.

## Testing Guidelines

Tests should cover:

- Valid inputs.
- Invalid inputs.
- Boundary conditions.
- Unicode handling.
- Error conditions.
- Relevant formatting options.
- Deterministic output where applicable.

Avoid relying on uncontrolled dates or random values when
a deterministic test can be written.

## Commit Conventions

Conventional commit prefixes are recommended.

| Prefix | Purpose |
| --- | --- |
| feat | New functionality |
| fix | Bug fixes |
| docs | Documentation |
| test | Tests |
| refactor | Internal improvements |
| perf | Performance improvements |
| ci | Continuous integration |
| chore | Maintenance |

Examples:

```text
feat: add timestamp conversion
fix: handle invalid Base64 padding
test: cover UUID validation
docs: update development guide
```

## Pull Request Checklist

- [ ] Changes are focused.
- [ ] Relevant tests are included.
- [ ] TypeScript compilation succeeds.
- [ ] Oxlint checks succeed.
- [ ] Unit tests succeed.
- [ ] Production build succeeds.
- [ ] Documentation is updated.
- [ ] No credentials or generated files are committed.

## Reporting Issues

Include:

- A clear description.
- Steps to reproduce.
- Expected behavior.
- Actual behavior.
- Browser and operating system.
- Relevant screenshots or logs.

Do not include credentials, private tokens or sensitive data.
