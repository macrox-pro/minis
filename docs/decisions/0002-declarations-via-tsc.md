# ADR 0002: Declarations emitted by tsc

Status: accepted

Context: The repository targets TypeScript 7 (`typescript@^7.1.2`) and Vite 8
(`vite@^8.4.3`). `vite-plugin-dts` does not support TypeScript 7's native compiler. This
matches [unibridge ADR 0003](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0003-declarations-via-tsc.md).
Storybook 11's default server docgen (`react-component-meta`) needs TypeScript `7.1+`
or TypeScript `6.x`.

Decision: Vite builds library JS in library mode (`build.rolldownOptions`).
`tsc --emitDeclarationOnly -p tsconfig.build.json` writes `dist/types`
(`declaration: true`, `emitDeclarationOnly: true`). Package `exports` map `types` to
`dist/types/*`. Storybook 11 uses the default docgen server on TypeScript 7.1.
The temporary builder fallback for TypeScript 7.0 was removed when 7.1 became stable.

Alternatives rejected: `vite-plugin-dts` (no TypeScript 7 support).

Consequences: Package consumers such as the playground typecheck against built output,
so `yarn verify` builds packages before typecheck. The Storybook workbench typechecks
against the source entry points it already loads through Vite. Storybook Controls and
Docs read component props through the TypeScript API.
