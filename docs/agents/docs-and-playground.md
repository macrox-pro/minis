# Docs and Playground Rules

This document is the shared contract for `apps/docs` and `apps/playground`.
Start with [AGENTS.md](../../AGENTS.md); repository-wide rules still apply.
Related documents: [styling and tokens](styling-and-tokens.md),
[stories and tests](stories-and-tests.md), [harness](harness.md), ADR 0017
(react-shiki), ADR 0018 (Tabler icons and disclosure motion).

## Purpose

- `apps/docs` is the public reference site: installation, theming, foundations,
  catalog and guides. Its content, examples, props and copyable source come from
  the single-source pipeline in `apps/docs/scripts/content-lib.ts`; generated
  JSON stays committed and `yarn check:docs` stays green.
- `apps/playground` is the living Mini App test harness and catalog
  verification surface. It must run as a real Mini App inside Telegram, VK and
  MAX webviews and as a standalone browser/PWA. Keep the `@unibridge/core/vite`
  plugin, multi-platform bundle, browser fallback, production
  `/minis/playground/` base, dev root `/` and PWA manifest/scope intact.
- Both apps are private consumers of `@macrox-pro/minis`. Never change
  `packages/minis` public exports, components, layers or tokens for app needs.
  No fake UI kit components in either app.

## Component-first layout

Build page shells, sidebars, cards, headers, nav rows, controls, separators and
content blocks from shipped Minis components whenever their contract fits:

- Panels and shells: `Surface` (default, `subtle`, `outlined`, `elevated`;
  `Component` for semantic elements such as `aside`), `Section`, `Card`.
  Do not repeat `rounded-surface border border-border bg-surface` on a raw
  `div`; use `Surface` and keep only geometry or a justified visual adjustment
  in `className` (for example the dashed safe-area preview border).
- Controls: `Button`, `IconButton`, `IconButton`/`Button` for disclosure
  triggers with `aria-expanded`/`aria-controls`, `Link`, `Field`, `Input`,
  `Select`, `Textarea`, `Switch`, `Checkbox`, `Slider`, `SegmentedControl`,
  `Tabs`, `Pagination`, `Breadcrumbs`, `Cell`, `List`.
- Content and feedback: `Text`, `Title`, `Subheadline`, `Caption`, `Code`,
  `Banner`, `Badge`, `Tag`, `Table` inside a focusable overflow `Surface`,
  `ProseList`, `Blockquote`, `Divider`, `Stack`, `Skeleton`, `Spinner`,
  `Progress`, `Empty`, and the overlay components (`Modal`, `Sheet`,
  `ActionSheet`, `Popover`, `Tooltip`, `Snackbar`).
- Use `tv` from `@macrox-pro/minis` for reusable recipes and grid/flex layout
  geometry the catalog does not cover. Semantic wrappers (`article`, `header`,
  `nav`, animation grid wrappers, story output) and layout containers are fine;
  duplicating a shipped component's visual recipe is not.
- Keep Tailwind utilities literal at the point of use. Do not extract class
  strings or fragments into constants or lookup objects. Sort classes with
  Prettier; never hand-sort.

## Spacing, radius and alignment

- Use the Minis six-step layout scale: `gap-space-1..6`, `p-space-*`,
  `px-space-*`, `py-space-*`, margins and offsets. Use component recipes and
  control tokens (`padding-control-*`, `gap-control-*`, `h-control-*`) for
  controls rather than raw spacing. Use `rounded-control` for controls, rows,
  chips and icon buttons and `rounded-surface` for panels/cards/code blocks.
  Only justified fixed geometry stays outside the scale (sticky offsets, shell
  max-height calc, sidebar widths, skeleton dimensions, color swatches).
- Align sidebar card tops with the main content top. Sticky offsets must
  account for the sticky header/NavBar height plus safe-area top plus body top
  padding using token-based calc; do not hard-code a larger offset that causes
  a jump at scroll start.
- Keep sidebar row rhythm consistent: unified type role/line height, row
  min-height, horizontal padding and list gaps across primary links, group
  summaries, nested links and external links. Nested borders, indentation and
  hover/active backgrounds share right edges with parent rows; expanded groups
  get clear bottom separation. Mobile menus stack cleanly with consistent gap
  and never leave focusable hidden controls.
- Audit every route and shared region, not only sidebars:
  - Docs: home, getting started, theming, foundations, catalog, guides,
    component pages and not-found; header, sidebar, main column, cards, code
    blocks, tables, callouts/banners, story examples, pagers and chips.
  - Playground: home, showcase and details; NavBar, mobile controls, sidebar
    cards, page headers, forms, action rows, showcase sections, tables,
    overlays, capabilities lab and safe-area preview.
- Check DOM bounding rects in a real browser at desktop (for example
  1440×900) and mobile (for example 390×844), in light and dark themes:
  header/container left-right edges, sidebar/main top alignment, card/surface
  edges, table/code/pager edges, horizontal overflow (`scrollWidth <=
innerWidth`) and sticky behavior after scroll. Record the measurements and
  screenshot evidence with the task report; fix unintended offsets instead of
  documenting them.

## Icons

- `@tabler/icons-react` is pinned to `3.60.0` (the Storybook version) in
  `apps/docs` and `apps/playground` only; see ADR 0018. Do not add a second
  icon library or put icons in `packages/minis`.
- Replace text glyphs and hand-drawn symbols with Tabler icons for chrome and
  controls (menu/close, theme, copy/check, chevrons, external links, back,
  add/remove, lifecycle, device actions, navigation and section icons).
- Decorative icons use `aria-hidden="true"` and inherit `currentColor`; size
  follows Minis `size-icon-*` tokens or component `[&_svg]:size-icon-*` rules.
  Icon-only controls keep an explicit `aria-label`; visible labels remain in
  the accessible name. Preserve existing accessible names in tests.

## Motion and accessibility

- Use CSS-only motion; no animation dependency. Disclosure lists use a
  controlled trigger with `aria-expanded`/`aria-controls`, an inert and
  `aria-hidden` collapsed panel, a `grid-template-rows` `0fr`/`1fr` transition
  and a rotating chevron. Add reduced-motion fallbacks
  (`motion-reduce:transition-none`, `motion-reduce:animate-none` or a
  `prefers-reduced-motion: reduce` keyframe override) to every transition and
  keyframe.
- Mobile menus (the docs sidebar and Playground controls) are contained
  overlays, not in-flow rows. Anchor the panel below the sticky header/NavBar
  with a token/safe-area calc, constrain its height to the viewport and let the
  inner wrapper scroll (`min-h-0 overflow-y-auto overscroll-contain`). Opening
  or closing a panel must not move the main content rect: `main` keeps the same
  x/y/width/height at every open/close transition sample, mid-motion
  screenshot and route-close. Do not animate body gap, margin or any property
  that participates in main layout, and do not push content down to reveal a
  menu.
- Keep the mobile panel mounted with a `grid-template-rows` `1fr`/`0fr` plus
  opacity transition (no `display: none` cut). Set `aria-hidden` and `inert`
  immediately when collapsed so descendants are non-focusable and hidden from
  assistive technology while an exit transition runs; restore focus to the
  menu trigger before inert when Escape, the trigger, a route link or a
  breakpoint collapse hides focused content. Gate the closed inert/hidden
  state by the breakpoint media query so a desktop sidebar is never inert.
  Desktop widths keep the sidebar in flow and sticky, always visible and
  accessible with transitions off (`md:` for docs, `lg:` for Playground).
  Do not animate the initial closed/open state, keep motion
  transform/grid/opacity based, and keep every transition gated on
  reduced-motion utilities or an equivalent `prefers-reduced-motion` rule.
- Route motion is width-appropriate. Mobile/narrow viewports keep the
  directional horizontal slide push/pop View Transitions from the Minis
  stylesheet. Desktop `min-width: 48rem` (768px) uses a subtler non-slide
  fade/crossfade with a slight vertical offset and scale, scoped to
  `@media (min-width: 48rem) and (prefers-reduced-motion: no-preference)` so
  reduced-motion users keep route transitions disabled. Keep Playground
  Details copy aligned with this behavior and test the motion CSS contract.
  Preserve existing overlay and tab motion.
- Keep docs routes, skip link, `aria-current`, mobile Escape close, theme
  cycling and content drift checks; keep playground TanStack router basepath,
  directional view transitions, host Back bridge, overlay host Back
  precedence, PWA and Unibridge behavior.

## Unibridge harness rules

- Read host state at runtime with `@unibridge/react` hooks (`useBridgeState`,
  `useLaunch`, `useFeature`, `useColorScheme`, `useThemeColors`, `useSafeArea`,
  `useViewport`, `useFullscreen`, `useControl`, `useDialog`, `useMainButton`,
  `useSecondaryButton`, `useBackButton`, `ControlSlot`). Never infer support
  from a platform name, preset label or mock description.
- Show feature state explicitly as `pending`, `native`, `mock`,
  `browser-fallback`, `control-fallback` or `unavailable`, and show control
  modes (`native`, `fallback`, `pending`). Features exposed by the browser
  adapter (`lifecycle`, `links`, `theme`, `viewport`, `storage`, `location`,
  etc.) are browser fallbacks and must never be labelled native host support;
  mock preview features are labelled mock; missing features with Minis
  controls are control fallbacks. Operations must report success, declined,
  unsupported or failed outcomes; unsupported actions stay disabled or explain
  fallback instead of throwing. Test browser fallback and mock host states
  explicitly (for example browser-fallback storage/dialog/buttons and mock
  Telegram/VK native features).
- Exercise host controls and device features with Minis fallback UI:
  lifecycle, links, haptics, back button, closing confirmation, theme, storage,
  cloudStorage, secureStorage, phone, dialog (with a Minis `Modal` fallback
  renderer), qr, share, location, safeArea, viewport and fullscreen.
- Mock host previews use the existing `@unibridge/core/mock` bridges and are
  clearly labelled as mock previews; switching a mock remounts the provider
  safely and disposes the previous bridge. Keep browser fallback and mock host
  states covered by tests (for example fallback dialog/buttons/storage and
  Telegram/VK native features).

## Version single source

- The docs version comes only from `packages/minis/package.json` through
  `apps/docs/src/version.ts` (`MINIS_VERSION`); the UI renders that value and a
  test asserts it equals the manifest.
- The Playground version comes only from the existing Vite
  `__MINIS_VERSION__` define built from the same manifest; tests assert the
  rendered `minis-version` matches it. Never hardcode a version in content, UI
  or tests.

## Verification

- Run focused tests for the changed layer, then `yarn format` followed by
  `yarn verify`. Require exit code `0` and zero warnings, including
  `yarn check:docs`, package build, typecheck, tests, Storybook build,
  Playground build and docs build.
- For visual/behavior work, include real-browser evidence (measurements and
  screenshots) for desktop/mobile and light/dark, plus disclosure open/close
  and reduced-motion checks. For mobile menus, sample the open and close
  transitions (for example at 0/50/100/150/200ms) and show that the main
  content rect x/y/width/height stays constant, with mid-transition
  screenshots. Report commands, exit codes, warnings and any skipped checks
  honestly.
