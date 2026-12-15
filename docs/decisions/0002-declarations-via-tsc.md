# ADR 0002: TypeScript 7 Declarations via `tsc --emitDeclarationOnly`

Status: accepted

## Context

The repository targets TypeScript 7 (`typescript@^7.0.2`) and Vite 8 (`vite@^8.4.3`), matching `macrox-pro/unibridge`. `vite-plugin-dts` does not support TypeScript 7's native compiler. Additionally, Storybook 11's default server-side docgen (`react-component-meta`) requires TypeScript `7.1+` (currently in RC) or TypeScript `6.x`.

## Decision

1. Build library JS with Vite 8 library mode (`build.rolldownOptions`) and emit `.d.ts` files with `tsc -p tsconfig.build.json` (`declaration: true`, `emitDeclarationOnly: true`, `outDir: "dist/types"`).
2. Configure Storybook 11 with `features: { docgenServer: false }` and `typescript: { reactDocgen: 'react-docgen' }` while on TypeScript `7.0.x`, and switch back to default `docgenServer: true` once TypeScript `7.1` reaches `latest`.

## Consequences

- Clean, zero-plugin `.d.ts` emission aligned with `unibridge` ADR 0003.
- Workspace builds run before typechecks inside `yarn verify`.
- Storybook Controls and Docs work reliably today with a one-line upgrade path on TypeScript `7.1`.
