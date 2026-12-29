# ADR 0017: react-shiki code highlighting in the docs app

Status: accepted

Context: The docs site renders copyable code blocks from two sources: structured
page content with `tsx`, `bash` and `css` snippets, and TSX sources extracted
from every visible Storybook story. Before this decision the blocks carried
plain text, so light and dark documentation themes changed the surface around
the code but not the syntax colors. The site needs highlighted tokens that
follow the active Minis color scheme, keep the existing code title, copy action,
selectable text and accessible labels, and add highlighting only to the private
docs app without touching `@macrox-pro/minis` exports or its runtime graph.

Decision:

- Only `apps/docs` adds the highlighting packages: `react-shiki` `^0.11.3` with
  its matching Shiki grammar and theme packages `@shikijs/langs` `^4.8.2` and
  `@shikijs/themes` `^4.8.2` (the version `shiki` resolves through
  `react-shiki`). All versions predate the Yarn `npmMinimalAgeGate: 1440`
  quarantine, which stays enabled. No package in `packages/` depends on Shiki or
  react-shiki.
- Bundle strategy: `react-shiki/core` creates one module-scope
  `createHighlighterCore` instance with `createJavaScriptRegexEngine()` and
  explicit dynamic imports for the only grammars the docs use (`tsx`, `bash`,
  `css`) and two themes (`github-light`, `github-dark`). The JavaScript RegExp
  engine avoids loading the Oniguruma WASM payload; the core entry avoids the
  full and web bundles that ship every bundled grammar. The docs Vite build
  keeps its existing vendor/minis/react code-splitting groups with no raised
  warning threshold.
- Theme handling: `CodeBlock` reads the resolved `colorScheme` from
  `useMinisTheme()`, which `MinisProvider` already derives for `auto`, `light`
  and `dark` (following `prefers-color-scheme` or a host scheme in `auto`), and
  passes exactly one Shiki theme, `github-light` or `github-dark`, to
  `useShikiHighlighter`. Changing the docs theme control re-renders the block
  and re-highlights tokens with the other theme. The generated `<pre>`
  background is made transparent with a literal Tailwind variant so the block
  keeps the Minis `bg-surface` surface, while token colors come from the active
  Shiki theme. The docs code header remains app-owned: title, language badge,
  copy button with the existing accessible label and `aria-live` confirmation,
  plus a labelled focusable code region with native selectable text.
- Languages without an explicit grammar fall back to Shiki's plain text
  behavior. Adding a new docs language means adding its `@shikijs/langs`
  dynamic import and documenting it here and in `apps/docs/README.md`.

Alternatives rejected: the `react-shiki` full bundle (all languages and themes,
much larger output); the `react-shiki/web` bundle (still loads every web
grammar and its dynamic imports collapsed into one oversized vendor chunk in
the docs build); the default Oniguruma WASM engine (extra WASM asset and startup
cost for three languages); Prism or highlight.js (separate theme CSS and token
pipeline outside the approved react-shiki integration); server-side static
highlighting (breaks the client-only single-page docs pipeline and theme
switching).

Consequences: the docs app carries the Shiki runtime plus three small grammars
and two themes; story and page code blocks are highlighted after mount, with
plain unhighlighted source as the first fallback render. The copy action still
writes the exact unhighlighted source, and docs content drift checks are
unchanged because highlighting is presentation-only.
