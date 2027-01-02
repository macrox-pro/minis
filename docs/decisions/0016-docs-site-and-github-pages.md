# ADR 0016: Custom documentation site and GitHub Pages publishing

Status: accepted

Context: Developers using `@macrox-pro/minis` need a documentation site with
installation, theming, foundations, guides and a catalog for every shipped
component. Storybook alone is a workbench, not an entry point for getting
started, and its docs pages duplicate source examples instead of presenting
copyable TSX beside the props reference. The site must publish next to the
Playground and Storybook on the same GitHub Pages project under `/minis/` with
no new runtime dependency and no docs generator framework.

Decision:

- `apps/docs` is a private Vite 8 + React 19 application styled with the Minis
  components, `MinisProvider` and `tv` from the package root. It has no docs
  generator and is excluded from the published package graph and public API.
- Production builds use the `/minis/` base while local dev stays at `/`. The
  Vite build writes `docs-static/` and copies `index.html` to `404.html` so
  GitHub Pages serves nested routes; the router strips the base for matching
  and adds it back for links. Nested `/minis/playground/` or `/minis/storybook/`
  paths reaching the docs 404 shell redirect to the matching sub-app.
- Content stays separate from presentation under `apps/docs/src/content/`:
  typed site chrome and page blocks live in `content/en/site.ts` and
  `content/en/pages.ts`; catalog summaries, accessibility notes, group
  assignment and story module references live in `content/en/catalog.ts`.
  Future locales add an English-shaped module and register it in
  `content/index.ts`; no language switcher is added yet.
- `apps/docs/src/content/en/catalog.ts` names every public component from
  `packages/minis/src/components/ui/index.ts` (including part-like exports such
  as `BreadcrumbsSeparator`) and originally assigned each one to one of the
  nine catalog groups in `docs/components/README.md`.
- `apps/docs/scripts/content-lib.ts` is the single-source pipeline:
  - examples and descriptions come from `packages/storybook/.storybook/*.stories.tsx`,
    with copyable TSX extracted through the existing `storyExamples` helper
    and raw fixture sources resolved for `?raw` stories;
  - live examples on docs pages render the same story modules as Storybook,
    skipping `!autodocs` stories;
  - props reference rows come from the real `*Props` TypeScript declarations
    plus `tv`/`defineVariants` variant recipes in
    `packages/minis/src/components/ui/*.tsx`, preserving JSDoc descriptions,
    defaults, omitted variant keys and inherited native `ComponentProps`;
  - `packages/minis/package.json` is the only version source: docs imports it
    directly in `apps/docs/src/version.ts` and the Playground injects the same
    manifest value at build time.
    The pipeline writes committed generated files under
    `apps/docs/src/generated/`. `yarn check:docs` regenerates them in memory and
    fails on any drift, missing or invented component, group mismatch, missing
    story, empty source, orphan story module or missing props declaration.
    `yarn verify` runs `check:docs` and the docs build/typecheck.
- The Playground builds with base `/minis/playground/` by default (override
  with `PLAYGROUND_BASE`, dev stays `/`), passes the base as the TanStack
  Router `basepath`, and sets the PWA manifest `start_url`/`scope` and service
  worker scope to the same base.
- One `.github/workflows/pages.yml` replaces the Storybook-only workflow. It
  runs on `v*` tags and `workflow_dispatch`, keeps `contents: read`,
  `pages: write`, `id-token: write` and the `pages` concurrency group, builds
  packages, docs, Playground and Storybook, then stages `docs-static/` at the
  artifact root with `playground/` and `storybook/` beside it.

Alternatives rejected: adding a docs generator such as VitePress or Docusaurus
(new toolchain/dependency, harder to reuse Minis components and story source);
hand-maintaining component metadata, props and snippets on separate pages
(drifts from exports and stories); a multi-app Pages workflow per artifact
(competing deployments and lost subpaths); hash routing only (deep links and
SEO suffer).

Consequences: component/docs changes require running
`yarn workspace @macrox-pro/minis-docs run content` so the generated files stay
in sync; `yarn check:docs` and `yarn verify` catch neglected updates. Storybook
remains the interactive workbench and every component page links to its story.
The published site is `/minis/` (docs), `/minis/playground/` (Playground) and
`/minis/storybook/` (Storybook), all built from one tag or manual dispatch.

## Update (2027-01-02)

[ADR 0046](0046-catalog.md) supersedes this ADR's original nine-group catalog
assignment. The catalog now uses the approved ordered taxonomy of ten groups
and 80 component rows; this ADR continues to govern the Docs application and
its generated-content pipeline.
