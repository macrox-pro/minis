# Docs and Playground Rules

Apply [AGENTS.md](../../AGENTS.md), [styling](styling-and-tokens.md), [stories](stories-and-tests.md) and [verification](harness.md).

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

## Layout

- Render shipped Minis components wherever their contracts fit. Use `Surface` for panels, accessible disclosure triggers, and focusable overflow surfaces for tables. Keep semantic wrappers and layout geometry local. Use `tv` from `@macrox-pro/minis` for reusable recipes.
- Follow [sizing](../sizing.md) for control geometry, the six-step space scale and control/surface radii. Justify exceptions such as sticky offsets and swatch dimensions.
- Align sidebar and main tops. Compute sticky offsets from header height, safe area and body padding. Match row typography, minimum height, spacing and nested right edges. Separate expanded groups. Keep hidden mobile items unfocusable.
- For layout audits cover every route including not-found and all shared regions. Measure header, sidebar, content, cards, tables, code and pager edges, sticky alignment after scroll and horizontal overflow (`scrollWidth <= innerWidth`). Fix unintended offsets within scope.

## Icons

- Follow ADRs 0018 and 0022. Use the same pinned `@tabler/icons-react` version across both apps and Storybook. Replace chrome glyphs and hand-drawn controls with Tabler.
- Decorative icons use `aria-hidden="true"` and inherit `currentColor`; size
  follows Minis `size-icon-*` tokens or component `[&_svg]:size-icon-*` rules.
  Icon-only controls keep an explicit `aria-label`; visible labels remain in
  the accessible name. Preserve existing accessible names in tests.

## Motion and accessibility

- Use CSS-only motion. Gate every transition and animation for reduced motion. Disclosure triggers own `aria-expanded` and `aria-controls`. Rotate the chevron and transition panel rows between `0fr` and `1fr`.
- Keep mobile menus mounted as overlays below the sticky header with safe-area offsets. Bound the rounded `Surface`/aside scrollport with `min-h-0 overflow-y-auto overscroll-contain`. Keep the shell fixed or sticky. Animate grid and opacity without shifting main content or cutting exits with `display: none`. Skip initial animation.
- Before a collapse hides focus (Escape, trigger, route link or breakpoint), restore the trigger. Apply `inert` and `aria-hidden` immediately on collapse. Desktop sidebars stay visible, sticky, in flow and interactive without transitions (`md:` Docs, `lg:` Playground).
- Follow ADR 0004. Directional route motion runs below 48rem only with no motion reduction. At desktop widths return `false` from `createMinisViewTransition` and disable CSS pseudo-element animations for raw callers. Back, host Back, swipe and history back skip motion by default, including tabs. Preserve forward push, opt-in `backTransition`, overlay and tab motion. Playground keeps this shared adapter contract and adds a local exception: only an explicit in-app Back request that is matched to the exact preceding history entry may use the reverse transition. The Playground enables transitions only when typed View Transitions are supported (`document.startViewTransition` and `CSS.supports("selector(:active-view-transition-type(a))")`); browsers without the type selector skip app transitions. Browser/native swipe Back and host/system Back remain direct. Keep `scrollRestoration: true`, reset mobile menu state on committed path changes, and synchronously skip an in-app transition while a route match is pending; do not wait or use timers. Keep Playground Details aligned.
- Preserve Docs routes, skip link, `aria-current`, mobile Escape, theme selection and content drift checks. Keep Playground router basepath and overlay precedence over host Back.

## Unibridge harness

- Read runtime state via `@unibridge/react`. Never infer support from a platform, mock or preset.
- Distinguish `pending`, `native`, `mock`, `browser-fallback`, `control-fallback` and `unavailable`. Show control modes (native, fallback, pending). Label browser adapters and mocks accurately. Report success, declined, unsupported or failed outcomes. Disable unsupported actions or explain the fallback.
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

## Visual verification

Record real browser measurements and screenshots on desktop and mobile, light and dark. Check disclosures and reduced motion. Sample mobile menu opening, closing and route-close including mid-motion screenshots. Require unchanged main x/y/width/height throughout.
