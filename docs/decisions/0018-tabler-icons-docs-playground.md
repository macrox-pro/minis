# ADR 0018: Tabler icons and disclosure motion in docs and Playground

Status: accepted

Context: `apps/docs` and `apps/playground` used text glyphs and hand-drawn
symbols for menu, close, theme, back, copy and expand controls while
`packages/storybook` already used `@tabler/icons-react` `3.60.0`. The docs
sidebar also expanded catalog groups and revealed the mobile menu instantly
with native `<details>` and display toggles, and both apps had alignment and
spacing drift from the Minis kit scale. The apps are private consumers of
`@macrox-pro/minis`; no public package should gain an icon dependency or new
animation API.

Decision:

- Add `@tabler/icons-react` pinned to `3.60.0` (the existing Storybook version)
  only to `apps/docs` and `apps/playground`. `packages/minis` and Storybook keep
  their current dependency graph, and Yarn `npmMinimalAgeGate: 1440` stays
  enabled.
- Use Tabler icons for app chrome and controls that previously relied on text
  glyphs or symbols: menu and close, theme scheme states, copy and copied
  confirmation, sidebar group chevrons, external Storybook/Playground links,
  story links, previous/next pager arrows, back controls, and Playground
  navigation and overlay triggers. Decorative icons always carry
  `aria-hidden="true"`; icon-only controls keep an explicit accessible name
  through `aria-label` or visible text, and visible labels stay in the
  accessible name.
- Keep icon sizing on Minis tokens: Button/IconButton/Link recipes size nested
  icons through the existing `[&_svg]:size-icon-*` rules, and standalone icons
  use `size-icon-sm` or the `size-icon-*` utilities. Icon color inherits
  `currentColor` from the surrounding text token.
- Disclosure motion is CSS-only and adds no dependency. Docs catalog groups
  use a controlled button with `aria-expanded`/`aria-controls`, an inert and
  `aria-hidden` collapsed panel, and a `grid-template-rows` `0fr`/`1fr`
  transition; the chevron rotates with a transform transition. Open groups get
  extra bottom spacing so expanded groups separate from the next group. The
  mobile docs sidebar reveals with a short grid-row and opacity keyframe
  animation. Playground gets the same pattern for its collapsible menu/list.
  Every transition carries `motion-reduce:transition-none` or a reduced-motion
  keyframe override; only transform, grid rows and opacity animate, so there is
  no layout shift at rest and existing overlay, tab and route View Transition
  motion stays intact.
- Layout spacing and radius audit in both apps uses the Minis six-step
  `space-*` scale, control padding/gap tokens, `rounded-control` and
  `rounded-surface`, with literal utilities at the point of use. Fixed
  geometry that stays outside the scale is limited to justified values such as
  sticky offsets derived from the header tokens, sidebar width, skeleton
  dimensions and the shell max-height calc.

Alternatives rejected: text glyphs and Unicode symbols (inconsistent baseline,
weight and accessibility across platforms); a second icon library or custom
SVG set (duplicates Storybook's existing Tabler set and adds weight);
JavaScript animation libraries (new runtime dependency for simple
disclosure); native `<details>` only (cannot animate height or chevron
consistently across browsers while keeping reduced-motion control).

Consequences: both apps share the Storybook icon language and keep a single
pinned icon dependency. The docs app adds two small icon modules and CSS
keyframes to its bundle; no public Minis exports, tokens or components change.
Future app chrome should use the existing Tabler set and the documented
reduced-motion disclosure pattern instead of text symbols or new libraries.

## Update (2026-12-29)

ADR 0022 clarifies the boundary: `@tabler/icons-react` `3.60.0` stays the
pinned icon set in `apps/docs`, `apps/playground` and Storybook stories, which
must use it instead of creating bespoke icon components. `packages/minis` has
no icon-library dependency or import and exports no icon components; its
private internal default icon primitives (chevrons, check, close, calendar,
clock, search mark) are strictly for component-owned affordances and are never
re-exported from barrels or subpaths.
