<p align="center">
  <img src="assets/brand/logo.png" alt="MINIS logo" width="128" height="128">
</p>

<h1 align="center"><code>@macrox-pro/minis</code></h1>

<p align="center">
  TypeScript + React UI Kit for building Mini Apps and plain React/PWA interfaces,<br>
  with optional <a href="https://github.com/macrox-pro/unibridge">@unibridge/react</a> 0.4.4+ host integration across Telegram, VK (including OK), MAX, and browsers.
</p>

<p align="center">
  <a href="https://macrox-pro.github.io/minis/">Docs</a> ·
  <a href="https://macrox-pro.github.io/minis/playground/">Playground</a> ·
  <a href="https://macrox-pro.github.io/minis/storybook/">Storybook</a>
</p>

<p>MINIS is in early development; component APIs and behavior may change between releases.</p>

- Standalone root (`@macrox-pro/minis`): UI components, tokens, pure `MinisProvider`, portals, overlays, date inputs, navigation helpers, and the router adapter with no `@unibridge/*` requirement.
- Optional integration (`@macrox-pro/minis/unibridge`): unibridge-aware `MinisProvider` (auto-mounts or nests `UnibridgeProvider`, forwards viewport/fallbacks/controls, host scheme/colors, safe-area/theme CSS vars) plus `fromUnibridgeThemeColors`.

## Workspace Layout

- `packages/minis` — Published `@macrox-pro/minis` UI package (tokens, variant/class utilities, provider & portal primitives, optional unibridge integration entry, navigation adapter, and the UI catalog).
- `apps/playground` — Vite 8 + PWA verification app for desktop and real Mini App hosts.
- `apps/docs` — Custom Vite + React documentation site (content, props and examples derive from package sources and Storybook stories).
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
yarn workspace @macrox-pro/minis-docs dev        # Start docs site dev server
yarn docs:content                                # Regenerate docs catalog/props/examples JSON
yarn check:docs                                  # Verify docs content drift
yarn test                                        # Run Vitest unit & component tests
yarn verify                                      # Full verification gate
```

## Documentation

- [Documentation site](https://macrox-pro.github.io/minis/) — Installation, theming, foundations, catalog and guides for developers.
- [Playground](https://macrox-pro.github.io/minis/playground/) — Published mobile and desktop verification sandbox with live theme controls.
- [Storybook](https://macrox-pro.github.io/minis/storybook/) — Interactive component workbench with every story.
- [Colored logo](assets/brand/logo.svg) — App-icon logo with a [512×512 PNG](assets/brand/logo.png) used at the top of this README.
- [Standalone SVG mark](assets/brand/mark.svg) — Simple, monochrome mark for reuse.
- [Docs site authoring rules](./apps/docs/README.md) — Content structure, source-of-truth pipeline and drift check.
- [Docs and Playground rules](./docs/agents/docs-and-playground.md) — Component-first layout, token spacing, Tabler icons, reduced-motion disclosures, zero-layout-shift mobile overlay menus, alignment audits, Unibridge harness states and single-source versions.
- [Component review](./docs/component-review.md) — Source findings and verification coverage.

- [Spacing, sizes and typography](./docs/sizing.md) — Layout steps, control sizes and type roles.
- [`CONCEPTION.md`](./CONCEPTION.md) — Product vision, principles, and scope.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Layer architecture, styling/tokens, portal & navigation design.
- [`AGENTS.md`](./AGENTS.md) — Shared entry point for all AI agents. See the [workflow](docs/agents/workflow.md) and [verification rules](docs/agents/harness.md).
- [`docs/llms.txt`](./docs/llms.txt) — Compact machine-readable SDK index.
- [`docs/decisions/`](./docs/decisions) — Architecture decision records.
