# `@macrox-pro/minis-docs`

Private custom Vite + React documentation site for `@macrox-pro/minis`. It uses
Minis components, `MinisProvider`, `tv` and the Minis stylesheet; there is no
docs generator framework. The only added app dependencies are `react-shiki` with the explicit Shiki
grammar/theme packages described in
[ADR 0017](../../docs/decisions/0017-react-shiki-docs-code-highlighting.md) and
`@tabler/icons-react` `3.60.0` described in
[ADR 0018](../../docs/decisions/0018-tabler-icons-docs-playground.md).

## Commands

```bash
yarn workspace @macrox-pro/minis-docs dev     # local dev at http://localhost:5173/
yarn workspace @macrox-pro/minis-docs build   # build to ../../docs-static (base /minis/)
yarn workspace @macrox-pro/minis-docs preview # preview the production /minis/ build
yarn workspace @macrox-pro/minis-docs run typecheck
yarn workspace @macrox-pro/minis-docs run content   # regenerate content JSON from sources
yarn check:docs                               # drift check, also part of yarn verify
yarn build:docs                               # alias for the workspace build
yarn verify                                   # full repository gate
```

`build:docs` expects `yarn build:packages` to have run first, because the app
imports the built `@macrox-pro/minis` package and its stylesheet. `yarn verify`
and the Pages workflow do this in order.

## Content and translations

All copy lives under `apps/docs/src/content/`:

- `types.ts` — typed content contract (pages, blocks, catalog entries, UI
  chrome strings).
- `en/site.ts` — locale metadata, navigation, external URLs and UI chrome.
- `en/pages.ts` — Getting started, Theming and tokens, Foundations, Guides,
  Catalog intro and home page as structured content blocks.
- `en/catalog.ts` — the nine locked group records and one English record per
  public component (name, group, story module, summary, accessibility note,
  optional `partOf`).

Components and pages only read this contract through `content/index.ts`. To add
a locale later, add a sibling folder with the same shape and register it in
`content/index.ts`; no presentation component needs to change. The site is
English-only today and has no language switcher UI.

## Single source of truth

`apps/docs/scripts/content-lib.ts` derives all technical content from existing
repository sources:

| Content           | Source                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| Public components | `packages/minis/src/components/ui/index.ts` exports                                                  |
| Locked groups     | `docs/components/README.md` "Locked groups" table                                                    |
| Live examples     | `packages/storybook/.storybook/*.stories.tsx` modules imported by the docs app                       |
| Copyable TSX      | `storyExamples` from `packages/storybook/src/story-source.ts` plus `?raw` sources                    |
| Example captions  | Story `parameters.docs.description` values                                                           |
| Props and API     | Real `*Props` TypeScript declarations and `tv` variant recipes in `packages/minis/src/components/ui` |
| Package version   | `packages/minis/package.json` (imported by `src/version.ts`; Playground injects the same manifest)   |
| Catalog summaries | Curated English text in `src/content/en/catalog.ts`                                                  |

Generated files in `src/generated/` are committed build inputs:

- `props.json` — parsed props rows and inherited native attributes per component.
- `sources.json` — copyable TSX source per story module and story export.
- `story-meta.json` — Storybook titles and example caption metadata per story module.

Never edit these files by hand. After changing component exports, `*Props`
types, `tv` variants, stories, the locked group taxonomy or the catalog,
regenerate:

```bash
yarn docs:content
```

`yarn check:docs` (wired into `yarn verify`) runs the pipeline in check mode and
fails on:

- generated files out of sync with their sources;
- a public component missing from the catalog, or a catalog entry that is not
  exported;
- catalog groups not matching the nine locked groups in `docs/components/README.md`;
- a missing story module, mismatched Storybook title, no visible story, an
  empty copyable source, or an orphan component story module;
- a component without a TypeScript props declaration or inherited attributes.

## Code highlighting and theme sync

`src/components/code-block.tsx` renders every page code block and every live
story TSX source with `react-shiki/core`. A module-scope highlighter loads only
the `tsx`, `bash` and `css` grammars and the `github-light` and `github-dark`
themes through dynamic imports, using the JavaScript RegExp engine without
WASM. `CodeBlock` reads the resolved scheme with `useMinisTheme()` from
`MinisProvider`, so the docs theme control (`auto` → `light` → `dark`) switches
the token colors and the generated `<pre>` theme class together; the block
surface stays on Minis `bg-surface` tokens. The header keeps the title,
language badge, copy button, accessible label and `aria-live` confirmation, and
the code region is a labelled focusable element with selectable text.

To support another language, add its `@shikijs/langs` dynamic import to the
highlighter and update ADR 0017 and this section. Do not import the full or web
react-shiki bundles; they load every bundled grammar and exceed the docs chunk
budget. The dependency and theme decisions are recorded in
[ADR 0017](../../docs/decisions/0017-react-shiki-docs-code-highlighting.md).

## Icons, motion and layout tokens

Icons come from `@tabler/icons-react` `3.60.0`, matching Storybook. Decorative
icons use `aria-hidden="true"`, icon-only controls keep an accessible name via
`aria-label`, and icon sizing follows the Minis `size-icon-*` tokens through
component recipes. Use Tabler icons for app chrome and controls instead of text
glyphs or hand-drawn symbols.

Catalog sidebar groups use a controlled disclosure button with
`aria-expanded`/`aria-controls`, an inert and `aria-hidden` collapsed panel and a
`grid-template-rows` transition with a rotating chevron. The mobile sidebar
reveals with the `docs-sidebar-reveal` keyframe in `src/styles.css`. Every
transition includes `motion-reduce:transition-none` or a reduced-motion
keyframe override, and collapsed content is excluded from focus and the
accessibility tree. Keep motion transform, grid-row or opacity based so it does
not shift layout at rest.

Layout rhythm uses the Minis six-step `*-space-*` scale, control padding and gap
tokens, `rounded-control` and `rounded-surface`. Literal utilities stay at the
point of use; fixed geometry is limited to justified sticky offsets derived
from the header tokens, the sidebar width and shell max-height calc. See
[ADR 0018](../../docs/decisions/0018-tabler-icons-docs-playground.md).

## Shared docs and Playground rules

Component-first layout, token-only spacing/radius, Tabler icon usage, reduced-motion disclosure
patterns, alignment audits, Unibridge harness states and single-source versions are governed by the
shared [docs and Playground rules](../../docs/agents/docs-and-playground.md). Use it with
[ADR 0018](../../docs/decisions/0018-tabler-icons-docs-playground.md) when changing app chrome or
motion.

## Authoring rules

1. Keep UI strings and page copy in `src/content/en/`; components hold layout
   and behavior only.
2. Add or update component stories in `packages/storybook/.storybook/` instead
   of writing separate docs examples. Stories tagged `!autodocs` stay hidden.
3. Update `src/content/en/catalog.ts` when the public component list, group
   assignment, summary or accessibility note changes; do not invent components
   beyond package exports.
4. Style docs UI with Minis components, semantic token utilities and `tv` from
   `@macrox-pro/minis`. Use literal Tailwind utilities at their point of use and
   avoid direct `tailwind-variants`, `tailwind-merge` or `clsx` imports.
5. Keep the generated JSON in sync with `yarn docs:content` before running
   `yarn verify`.
6. Content links use app-internal paths (`/components/`, `/getting-started/`);
   the router adds the deployment base. External links point to the published
   Storybook and Playground URLs in `src/content/en/site.ts`.
7. Code examples and story sources are highlighted by `CodeBlock`; do not add
   ad-hoc `<pre>` markup or another highlighter.

## Hosting

Production builds use the `/minis/` base; dev stays at `/`. The build writes
`docs-static/` and copies `index.html` to `404.html` for GitHub Pages deep-link
refreshes. `.github/workflows/pages.yml` publishes docs at `/minis/`, the
Playground at `/minis/playground/` and Storybook at `/minis/storybook/` on `v*`
tags and manual dispatch. See
[ADR 0016](../../docs/decisions/0016-docs-site-and-github-pages.md).
