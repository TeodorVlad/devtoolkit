# Contributing to DevToolkit

Thank you for your interest in contributing to DevToolkit.

DevToolkit aims to provide useful, accessible and privacy-focused
developer utilities through an open-source web application.

Contributions of all experience levels are welcome.

## Ways to Contribute

- Report bugs.
- Suggest new developer utilities.
- Improve existing tools.
- Write automated tests.
- Improve documentation.
- Improve accessibility.
- Review performance.
- Identify security concerns.
- Improve responsive layouts.

## Getting Started

### 1. Fork the repository

Fork the DevToolkit repository using GitHub.

### 2. Clone your fork

```bash
git clone https://github.com/YOUR_USERNAME/devtoolkit.git
cd devtoolkit
```

### 3. Configure the upstream remote

```bash
git remote add upstream https://github.com/TeodorVlad/devtoolkit.git
```

### 4. Install dependencies

```bash
cd apps/web
pnpm install --frozen-lockfile
```

### 5. Start the development server

```bash
pnpm dev
```

## Creating a Branch

Use a descriptive branch name.

```bash
git switch -c feature/new-tool
```

Examples:

- feature/yaml-formatter
- fix/base64-validation
- docs/update-readme
- test/improve-coverage
- refactor/tool-registry

## Development Guidelines

- Use TypeScript for application logic.
- Prefer small, focused functions.
- Separate utility logic from presentation.
- Follow the existing project structure.
- Avoid unnecessary dependencies.
- Handle invalid input explicitly.
- Keep tool input processing local.
- Avoid logging sensitive user input.
- Use accessible controls and labels.
- Support responsive layouts.

## Adding a New Tool

Create a dedicated directory inside:

```text
apps/web/src/tools/
```

A typical tool contains:

```text
example/
|-- ExampleTool.tsx
|-- ExampleTool.css
`-- example.utils.ts
```

New tools should include:

- A clear purpose.
- Input validation.
- Useful error messages.
- Consistent styling.
- Relevant automated tests.
- Documentation.
- Appropriate privacy considerations.

Register the tool in the application dashboard.

## Running Quality Checks

From `apps/web`, run:

```bash
pnpm lint
pnpm test
pnpm test:coverage
pnpm build
```

Resolve relevant failures before submitting a pull request.

## Testing

Tests should cover:

- Expected behavior.
- Invalid inputs.
- Boundary conditions.
- Unicode handling.
- Error handling.
- Relevant configuration options.

Avoid relying on uncontrolled timestamps or random values
when deterministic tests are possible.

## Commit Messages

Conventional commit prefixes are recommended.

```text
feat: add YAML formatter
fix: handle malformed input
test: expand timestamp coverage
docs: improve installation guide
refactor: simplify tool registration
perf: optimize text comparison
ci: update workflow configuration
chore: update dependencies
```

## Pull Requests

Before submitting:

- Keep the changes focused.
- Describe the problem being solved.
- Explain important implementation decisions.
- Include relevant tests.
- Update documentation when necessary.
- Include screenshots for visual changes.
- Avoid committing generated files or credentials.

Pull requests are reviewed according to project needs,
maintainer availability and implementation quality.

## Reporting Security Issues

Do not publish sensitive vulnerability details in public issues.

See [SECURITY.md](SECURITY.md) for reporting guidance.

## License

By contributing, you agree that your contributions may be
distributed under the project's MIT License.

## Community

Please follow the project's
[Code of Conduct](CODE_OF_CONDUCT.md).
