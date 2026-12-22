# ADR 0002: Declarations emitted by tsc

Status: accepted

Context: The repository targets TypeScript 7 (`typescript@^7.0.2`) and Vite 8
(`vite@^8.4.3`). `vite-plugin-dts` does not support TypeScript 7's native compiler. This
matches [unibridge ADR 0003](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0003-declarations-via-tsc.md).
Storybook 11's default server docgen (`react-component-meta`) needs TypeScript `7.1+`
or TypeScript `6.x`.

Decision: Vite builds library JS in library mode (`build.rolldownOptions`).
`tsc --emitDeclarationOnly -p tsconfig.build.json` writes `dist/types`
(`declaration: true`, `emitDeclarationOnly: true`). Package `exports` map `types` to
`dist/types/*`. Storybook 11 stays on `features: { docgenServer: false }` and
`typescript: { reactDocgen: 'react-docgen' }` while TypeScript is `7.0.x`, and switches
back to the default `docgenServer: true` once TypeScript `7.1` is `latest`.

Alternatives rejected: `vite-plugin-dts` (no TypeScript 7 support).

Consequences: Package consumers such as the playground typecheck against built output,
so `yarn verify` builds packages before typecheck. The Storybook workbench typechecks
against the source entry points it already loads through Vite. Storybook Controls and
Docs work on TypeScript `7.0.x`, with a one-line path back to the default docgen server.
