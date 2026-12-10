# Architecture

## Overview

DevToolkit is a client-side web application built with React,
TypeScript and Vite.

The project separates user interface components from utility logic
to support maintainability and automated testing.

## Application Layers

```mermaid
flowchart TD
    A[Browser] --> B[React Application]
    B --> C[Tool Dashboard]
    C --> D[Tool Components]
    D --> E[Utility Functions]
    E --> F[Browser APIs]
    E --> G[Web Crypto API]
    E --> H[Web Worker]
    D --> I[Clipboard and Downloads]
```

## Presentation Layer

The React application provides:

- Tool discovery.
- Search and category filtering.
- Tool navigation.
- Input and output interfaces.
- Error and status feedback.
- Responsive layouts.

The main application registers available tool components
and controls which component is displayed.

## Utility Layer

Each tool has a dedicated directory containing its
component, styles and utility functions.

Typical structure:

```text
tool/
|-- ToolComponent.tsx
|-- ToolComponent.css
`-- tool.utils.ts
```

Utility functions should remain independent of React whenever
possible.

This separation allows deterministic functionality to be tested
without rendering the complete interface.

## State Management

Application and tool state are managed through React hooks.

A centralized external state management library is not currently
required by the architecture.

## Browser APIs

The application uses browser APIs for functionality including:

- TextEncoder and TextDecoder.
- Base64 encoding and decoding.
- URL and URLSearchParams.
- Web Crypto.
- Web Workers.
- Clipboard access.
- Blob and object URL downloads.
- International date and time formatting.

Some browser APIs require a secure context or user interaction.

## Regular Expression Execution

The Regex Tester includes a Web Worker execution path.

The worker separates expression execution from the main
application thread and includes a timeout mechanism.

The synchronous utility function is also used for unit testing.

## Data Processing

Tool inputs are processed locally.

```mermaid
flowchart LR
    A[User Input] --> B[Validation]
    B --> C[Local Processing]
    C --> D[Result]
    D --> E[Display]
    D --> F[Copy]
    D --> G[Download]
```

The application does not require a backend database.

External assets and the hosting environment may still involve
network requests.

## Testing Architecture

Vitest is used for utility-level testing.

V8 coverage reports provide visibility into executed statements,
branches, functions and lines.

Browser integration and end-to-end tests are planned improvements.

## Deployment

Vite generates static production assets.

The repository includes GitHub Actions workflows for continuous
integration and GitHub Pages deployment.

Deployment requires repository configuration and successful
workflow execution.
