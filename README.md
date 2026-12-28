# `@macrox-pro/minis`

TypeScript + React UI Kit and SDK for building Mini Apps interfaces across Telegram, VK (including OK), MAX, and desktop/PWA browsers on top of [`@unibridge/react`](https://github.com/macrox-pro/unibridge).

## Workspace Layout

- `packages/minis` — Published `@macrox-pro/minis` SDK package (tokens, variant/class utilities, provider & portal primitives, navigation adapter, and the UI catalog).
- `apps/playground` — Vite 8 + PWA verification app for desktop and real Mini App hosts.
- `packages/storybook` — Storybook 11 (`@storybook/react-vite`) component workbench.

## Quick Start

```bash
corepack enable
yarn install
yarn verify
```

### Common Commands

```bash
yarn storybook                                   # Start Storybook dev server
yarn workspace @macrox-pro/minis-playground dev  # Start PWA playground
yarn test                                        # Run Vitest unit & component tests
yarn verify                                      # Full verification gate
```

## Documentation

- [Storybook](https://macrox-pro.github.io/minis/storybook/) — Published component catalog and interactive examples.
- [Component review](./docs/component-review.md) — Source findings and verification coverage.

- [Spacing, sizes and typography](./docs/sizing.md) — Layout steps, control sizes and type roles.
- [`CONCEPTION.md`](./CONCEPTION.md) — Product vision, principles, and scope.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Layer architecture, styling/tokens, portal & navigation design.
- [`AGENTS.md`](./AGENTS.md) — Shared entry point for all AI agents. See the [workflow](docs/agents/workflow.md) and [verification rules](docs/agents/harness.md).
- [`docs/llms.txt`](./docs/llms.txt) — Compact machine-readable SDK index.
- [`docs/decisions/`](./docs/decisions) — Architecture decision records.
