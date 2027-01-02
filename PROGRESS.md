# PROGRESS

Current work and merged outcomes. Goals live in `docs/plans/ROADMAP.md`.

## Now

- **Docs and Playground reference overhaul, select family, Switch icons, selection motion and route transitions.** Branch `feat/docs-playground-select-motion`, open PR: [#71](https://github.com/macrox-pro/minis/pull/71). Split the native `NativeSelect` from custom `Select` and separate `MultiSelect` on a shared `OptionPopup` core (`FieldPopup`/`useFieldPopup`) with icons, search, editable removal, explicit focus/ARIA model, hidden-input forms contract and RHF Controller tests ([ADR 0019](docs/decisions/0019-select-multiselect-split.md), [ADR 0009](docs/decisions/0009-forms-value-contract.md) update). Added `Switch` `checkedIcon`/`uncheckedIcon` inside the moving thumb ([ADR 0021](docs/decisions/0021-switch-state-icons.md)), shared `animation` selection indicators for `Tabs`/`Tabbar`/`SegmentedControl` with `resolveMotionConfig` and `useSelectionIndicator` ([ADR 0020](docs/decisions/0020-selection-motion.md)), desktop route-transition opt-out plus backward traversal skip and narrow-only CSS safety ([ADR 0004](docs/decisions/0004-routing-adapter-and-tanstack.md) update), and the internal icon default policy with a private `icons.tsx` exception ([ADR 0022](docs/decisions/0022-no-icons-in-ui-package.md)). Overhauled `apps/docs` (NavBar-only version and compact IconButton theme switcher, catalog hierarchy with nested `partOf` children and documented `Navigation` display exception, Preview/Code Minis Tabs with lazy CodePanel, rounded `Surface` sidebar scrollport, heading permalinks, rendered-heading right TOC with IntersectionObserver, full location-hash post-render scroll) and `apps/playground` (Surface sidebar scrollport, no desktop route CSS, custom Select/MultiSelect showcase, per-scope storage clarity and outcomes, preview vs adapter-source labels, read-only fullscreen states, dialog/closing-confirmation/pending tests). Updated stories, `docs/forms.md`, `docs/llms.txt`, `docs/components/README.md`, docs/playground agent rules and generated docs content; verified with `yarn format` + full `yarn verify` and browser measurements on desktop 1440×900 and mobile 390×844 (real iOS edge-swipe feel remains unverified without device Safari).

- **Docs and Playground visual audit.** Fixed sidebar alignments and sticky offsets in both apps, moved layout onto shipped Minis components and kit spacing/radius tokens, adopted Tabler icons (Storybook version 3.60.0) via [ADR 0018](docs/decisions/0018-tabler-icons-docs-playground.md), added reduced-motion-safe menu disclosure and mobile overlay motion with stable main content, made playground route transitions width-adaptive, and expanded the playground into a UniBridge Mini App verification harness with runtime native/fallback/mock states. Added shared AI agent rules in [docs/agents/docs-and-playground.md](docs/agents/docs-and-playground.md) and kept versions single-sourced from `packages/minis/package.json`. Open PR: [#70](https://github.com/macrox-pro/minis/pull/70).

- **Documentation site and GitHub Pages publishing.** Added `apps/docs` (custom Vite + React + Minis docs with Getting started, Theming and tokens, Foundations, Catalog across all ten groups, Guides, Storybook/Playground links, live story examples, copyable TSX and props derived from real TypeScript declarations; single-source content pipeline with `yarn check:docs` drift check in `yarn verify`). Playground shows the package version from `packages/minis/package.json`, builds under `/minis/playground/` with router basepath, PWA manifest start_url/scope and service worker while local dev stays at `/`. One Pages workflow publishes docs, Playground and Storybook together on `v*` tags and `workflow_dispatch`; [ADR 0016](docs/decisions/0016-docs-site-and-github-pages.md), README links, docs authoring rules and `docs/llms.txt` updated. Open PR: [#68](https://github.com/macrox-pro/minis/pull/68).

- **Unibridge 0.4.2 alignment and standalone UI package.** Root `@macrox-pro/minis` works without `@unibridge/*` (optional peers and pure `MinisProvider`); the optional `@macrox-pro/minis/unibridge` entry keeps the unibridge-aware provider, theme mapping and host-back binder. Overlays (`Modal`, `Sheet`, `ActionSheet`, `Popover`) own LIFO host Back once; `NavBar` fallback back props and policy are removed; docs, ADR 0015 and app-level host-capability guidance are updated. Open PR: [#67](https://github.com/macrox-pro/minis/pull/67).

- **CalendarStrip smooth animation.** Uses a 360ms `ease-in-out` default and retargets active glides from the current position and velocity, while keeping same-target coalescing, native snap lifecycle and refresh-aware `requestAnimationFrame` updates. Verified with a rapid-reversal Storybook trace on the 120Hz browser display and focused helper/component regressions. Open PR: [#66](https://github.com/macrox-pro/minis/pull/66).

- **Surface composition.** Surface accepts a typed native element and custom data slot. Section renders through Surface and keeps its semantic root, spacing and header association.

- **Catalog follow-up.** Steps aligns markers to the required title. CalendarStrip supports typed pins and one keyboard stop. Field and adornment changes preserve edits. Composite labels name groups. Updated native slider steps, row activation, sheet insets, dismissal and navigation. Wide Docs controls scroll locally. Banner aligns icons to the first title line and groups copy before actions. See [component review](docs/component-review.md).

- **Catalog review.** Reviewed UI exports and stories in [the component review](docs/component-review.md). Added explicit Field orientation, composed Label, responsive rails and copyable TSX in Docs. Existing horizontal fields need an explicit orientation.

- **Catalog consistency.** Aligned Storybook spacing, controls and descriptions, isolated inline Docs themes, fixed narrow-screen examples and utility overrides, and documented defaults in `docs/sizing.md`.
- **Adaptive split.** Waiting on human approval to build. Goal: `docs/plans/ROADMAP.md`.

## Done

- **Pagination icons/single-line stretch, Spinner flex shrink and mandatory goals-file rule.** Pagination now defaults to private built-in chevron Previous/Next controls in square `shrink-0` `IconButton`s; `previousIcon`/`nextIcon` override the glyph, explicit `previousLabel`/`nextLabel` render visible stretched text controls, and the full-width `flex-nowrap` row stretches page groups/text controls with `flex-1 min-w-0` and `px-0` page buttons. Spinner adds base `shrink-0` so flex rows cannot squash its square control box (PR #79). Every brief must reference a dated goals file under `.agent-runs/plans/` (`AGENTS.md`, `docs/agents/workflow.md`). Updated tests/stories/docs, ADR 0038 dated update and generated docs content; verified with team T4/T5 PASS, lead focused checks (32 tests), `yarn format` and full `yarn verify` (zero warnings, 111 files/957 tests). Merged in https://github.com/macrox-pro/minis/pull/80 and https://github.com/macrox-pro/minis/pull/79 and released as v0.5.2.

- **Spinner sizing, content containment and StateFlow icon fix.** Ring now fills the `sm`/`md`/`lg` control box (32/40/48px) with `size-full`, content uses circular `inset-[20%]` overflow-hidden containment with child max-size constraints, and the StateFlow story swaps inner icons by state (`IconUpload`/`IconCheck`/`IconX`); docs/ADR 0040 sizing clarification and tests/browser evidence updated. Merged in https://github.com/macrox-pro/minis/pull/78 and released as v0.5.1.

- **UI refinement follow-up: Toggle/ToggleGroup, SnackbarProvider, nested Dropdown, Stack, timing and catalog.** Split selection into `Toggle`/`ToggleGroup` and made `Button`/`ButtonGroup` grouping-only; added `SnackbarProvider` + `useSnackbar` with portal-wide batches and exit-animation retention, recursive desktop/mobile `Dropdown` submenus, `Stack` `justify="between"` with example sweep, required-count Pagination icons, IconButton circle/ghost variants with safe link demos, Spinner children-only semantic rings and CSS state motion, Tooltip shared arrow surface and seamless radius, centralized caller-overridable JS/CSS timing (`timing.ts`/`timing.css`, published styles fix), and the approved ten-group/80-row catalog with Section in Layout, Snackbar in Overlays, a single per-page development notice, and argumented ADRs 0037–0046. Verified with `yarn format`, full `yarn verify` (zero warnings, 111 files/950 tests), 80/80 browser matrix checks, and independent review. Merged in https://github.com/macrox-pro/minis/pull/77 and released as v0.5.0.

- **UI API audit refactor (F-01..F-11).** Added centralized English label defaults with per-component overrides (no provider or i18n dependency), range Slider thumb naming, exported helper types and `breadcrumbsSeparatorVariants`, strict discriminated `Accordion` props, icon-independent Tabbar badges, the localized Done action in the TimeInput picker, root-only MultiSelect `className`, polymorphic IconButton button/anchor roots, shared typeahead reset timing, PinInput length clamping, and repaired component/detail documentation and Storybook order per [ADR 0036](docs/decisions/0036-ui-api-audit-additions.md). Verified with `yarn format`, full `yarn verify` and independent review. Merged in https://github.com/macrox-pro/minis/pull/76.

- **Spinner completion states and Playground storage/product audit.** Added caller-controlled `Spinner` `state` (`loading | success | error`) with semantic default colors, static private completion glyphs, optional `stateIcon`, state-aware status labels and a button-driven loading-flow story/docs example ([ADR 0031](docs/decisions/0031-spinner-center.md) update). Consolidated the Playground product surface (single Home OverlayLab with Showcase link, one CTA per destination, explicit Showcase loading toggle) and reworked Storage with one scope selector, selected-scope detail, live stored-value snapshot, verified Save/Read/Remove outcomes, per-scope in-memory known-key registry, serialized actions with stale-result guards and truthful bridge pending/error/unsupported states. Verified with `yarn format` and full `yarn verify` (zero warnings), independent Spinner and Playground reviews, and desktop/mobile browser checks. Merged in https://github.com/macrox-pro/minis/pull/75.

- **Documentation code highlighting and Playground sandbox.** `apps/docs` highlights code blocks and story TSX with `react-shiki` core (`tsx`, `bash`, `css`; `github-light`/`github-dark` synced to the Minis color scheme), adopts shipped Minis components and kit spacing across layout, navigation, props tables and code blocks, and documents the dependency in [ADR 0017](docs/decisions/0017-react-shiki-docs-code-highlighting.md). `apps/playground` is rebuilt as a responsive Unibridge-powered sandbox with theme/scheme/accent presets, bridge and safe-area diagnostics, host-back and overlay demonstrations, and a nine-group component showcase while keeping `/minis/playground/` and PWA behavior. Merged in https://github.com/macrox-pro/minis/pull/69.

- **Calendar refactor.** Added live default `today` with DST-safe midnight/visibility/focus refresh and SSR-safe snapshot, `CalendarStrip` `animation` (duration/easing, click/keyboard/external date, cancel/reduced-motion, `scroll={false}` recentering), configurable `DateInput`/`TimeInput` masks, and public inline `TimePicker` wheel reused by `TimeInput` in Popover/Sheet, per [ADR 0014](docs/decisions/0014-calendar-refactor.md); kept native Date/Intl per research, added Test economy rule and trimmed redundant tests. Merged in https://github.com/macrox-pro/minis/pull/64.

- **Adaptive NavBar.** Added Layout `NavBar` composing `FixedBar` with fluid width, `leading`/`title`/`actions` slots, `auto`/`never`/`always` fallback back control, and caller-composed `Split` placements (full width above or inside `Split` content). Includes ADR 0013, ADR 0006 update, Storybook stories, and browser/axe evidence. Merged in https://github.com/macrox-pro/minis/pull/62.

- **Calendar quality cleanup.** Cached and reused `Intl.DateTimeFormat` in the shared date helpers (removing per-day formatter construction), moved `calcDates` into `src/lib/calendar-date.ts`, and reused `inputVariants` in `DateInput`/`TimeInput` instead of duplicating the field recipe. Merged in https://github.com/macrox-pro/minis/pull/61.

- **CalendarRange highlight colors.** Added additive `rangeColor`, `rangeBackground` and `rangeForeground` props to `CalendarRange` (filled endpoints/single/pending indicators, the whole continuous band including endpoint half-segments, selected-range day numbers, endpoint pin fallback), per the ADR 0011 update, with helper tests, Storybook `CustomHighlight` and docs. Merged in https://github.com/macrox-pro/minis/pull/60.

- **Calendar pins, day types and date/time inputs.** Added typed pins and `dayType`/`dayTypes` coloring to `Calendar`, `CalendarRange`, `DatePicker` and the `DateInput` picker; added Forms `DateInput` and `TimeInput` with locale-derived masked manual entry and optional Popover/Sheet pickers, per [ADR 0012](docs/decisions/0012-date-time-inputs.md) and the ADR 0011 update. Merged in https://github.com/macrox-pro/minis/pull/59.

- **Calendar polish.** Refined the calendar family: continuous cell-layer range band with row caps and circular indicators, border-free day visuals, internal spacing rhythm, shared navigation hook/header/typography/Adorned reuse, DatePicker `before`/`after` icon slots, CalendarStrip ring-containment padding, Storybook icon/range stories and a project-wide [references index](docs/references.md) including Gravity UI. Merged in https://github.com/macrox-pro/minis/pull/58.

- **Calendar components.** Added Forms `Calendar`, `CalendarRange`, and `DatePicker` with a shared local-date core, APG date-grid keyboard, range selection, width-based Popover/Sheet presentation and optional host back, per [ADR 0011](docs/decisions/0011-calendar-components.md). `CalendarStrip` shares the date core without API changes. Merged in https://github.com/macrox-pro/minis/pull/57.

- **UI, hooks and Storybook.** Merged in https://github.com/macrox-pro/minis/pull/55. Refined selection, refs, ARIA links, theme cleanup and repeated list and overlay work. Verified TypeScript 7.1 docgen and separate preview and accessibility chunk budgets.

- **UI catalog refactor.** Merged in https://github.com/macrox-pro/minis/pull/54. Fixed selection, bounds, snackbar refs and timing, calendar browsing and form integration.

- **Agent documentation.** Merged in https://github.com/macrox-pro/minis/pull/53. Shared agent rules across editors, local planning in `.agent-runs/plans/`, and scoped verification checks.

- **Catalog corrections.** Merged in https://github.com/macrox-pro/minis/pull/52. Card no longer clips its elevated shadow, Section stories show pressable Cells on Surface, Tabbar gains `showLabels`, and Split stories compose Cells with Divider.
- **Surface and Divider.** Merged in https://github.com/macrox-pro/minis/pull/51. `Surface` and `Divider` landed in Display, Card nests Surface, Section stories place pressable Cells on Surface, and overlay stories compose Divider at named group boundaries.
- **Snackbar peek stack.** Merged in https://github.com/macrox-pro/minis/pull/50. Several open `Snackbar` mounts form a collapsed peek stack.
- **Cell radius and selected fill.** Merged in https://github.com/macrox-pro/minis/pull/49. `Cell` is a rounded row with no bottom divider; selected and hover keep the control radius. List keeps its gap.
- **Section header and footer.** Merged in https://github.com/macrox-pro/minis/pull/48. `Section` uses `header` and `footer` (`ReactNode`) in place of `title`.
- **Named kit token classes.** Merged in https://github.com/macrox-pro/minis/pull/47. Arbitrary CSS-variable classes become named kit utilities. CSS variables `--minis-*` stay. ADR 0010.
- **Tailwind-variants consistency.** Merged in https://github.com/macrox-pro/minis/pull/46. Catalog UI variants and slots go through `tv` / `defineVariants` recipes. `Breadcrumbs` gains `BreadcrumbsSeparator` and a `separator` prop.
- **Storybook stories location.** Merged in https://github.com/macrox-pro/minis/pull/45. Every story lives in `packages/storybook/.storybook/`.
- **Storybook docs pass.** Merged in https://github.com/macrox-pro/minis/pull/44. Story and component descriptions, enum controls, and the `Split` story.
- **Catalog consistency pass.** Merged in https://github.com/macrox-pro/minis/pull/43. Forms contract (ADR 0009), overlay recipes, spacing and elevation tokens (ADR 0008).
- **Slider look unify.** Merged in https://github.com/macrox-pro/minis/pull/42. Single-value and range `Slider` share one custom track and thumb.
- **Catalog review follow-up.** Merged in https://github.com/macrox-pro/minis/pull/41. Icon slots, `Form`, and range `Slider`.
- **Catalog review corrections.** Merged in https://github.com/macrox-pro/minis/pull/40. Timeline, `Steps`, Storybook canvas, and integration stories.
- **Catalog Storybook review corrections.** Merged in https://github.com/macrox-pro/minis/pull/38. Catalog remarks plus `Split`, `Tabbar`, and `Badge`.
- **Storybook package.** Merged in https://github.com/macrox-pro/minis/pull/37. Storybook lives in `packages/storybook`.
- **Storybook color scheme switch.** Merged in https://github.com/macrox-pro/minis/pull/36.
- **Storybook integration stories.** Merged in https://github.com/macrox-pro/minis/pull/35.
- **Storybook TanStack Table resolution.** Merged in https://github.com/macrox-pro/minis/pull/34.
- **Catalog 40% behavior pass.** Merged in https://github.com/macrox-pro/minis/pull/33.
- **Catalog 40% pass.** Merged in https://github.com/macrox-pro/minis/pull/32. Named catalog exports landed, including `CalendarStrip`, `ProseList`, `Timeline`, `Card`, `Banner`, `Table`, `Stack`, and `FixedBar`.
- **Catalog coarse pass: Navigation.** Merged in https://github.com/macrox-pro/minis/pull/31.
- **Catalog coarse pass: Overlays.** Merged in https://github.com/macrox-pro/minis/pull/30.
- **Catalog coarse pass: Feedback.** Merged in https://github.com/macrox-pro/minis/pull/29.
- **Catalog coarse pass: Display.** Merged in https://github.com/macrox-pro/minis/pull/28.
- **Catalog coarse pass: Collections.** Merged in https://github.com/macrox-pro/minis/pull/27.
- **Catalog coarse pass: Forms.** Merged in https://github.com/macrox-pro/minis/pull/26.
- **Catalog coarse pass: Actions.** Merged in https://github.com/macrox-pro/minis/pull/24.
- **Catalog coarse pass: Typography.** Merged in https://github.com/macrox-pro/minis/pull/23.
- **Button size font.** Merged in https://github.com/macrox-pro/minis/pull/22.
- **Button.** Merged in https://github.com/macrox-pro/minis/pull/21.
- **Button tokens.** Merged in https://github.com/macrox-pro/minis/pull/18.
- **Typography components.** Merged in https://github.com/macrox-pro/minis/pull/16.
- **Typography tokens.** Merged in https://github.com/macrox-pro/minis/pull/14.
- **Theme tokens.** Merged in https://github.com/macrox-pro/minis/pull/12.
- **Catalog design decisions.** Merged in https://github.com/macrox-pro/minis/pull/10.
- **Progress citations.** Merged in https://github.com/macrox-pro/minis/pull/9.
- **Catalog taxonomy.** Merged in https://github.com/macrox-pro/minis/pull/8.
- **Component catalog analytics.** Merged in https://github.com/macrox-pro/minis/pull/7.
- **Theme provider.** Merged in https://github.com/macrox-pro/minis/pull/6.
- **Decisions and Prettier.** Merged in https://github.com/macrox-pro/minis/pull/5.
- **Task template.** Merged in https://github.com/macrox-pro/minis/pull/3.
- **Planning rules.** Merged in https://github.com/macrox-pro/minis/pull/2.
- **Foundation.** Merged in https://github.com/macrox-pro/minis/pull/1.
