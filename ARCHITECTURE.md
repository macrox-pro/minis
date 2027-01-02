# ARCHITECTURE

## Monorepo Layout

```text
packages/
  minis/                         @macrox-pro/minis (published ESM library; component source)
    src/
      styles/                    Layer 0: Tailwind v4 @theme inline tokens & View Transition CSS
      lib/                       Layer 1: cn + tailwind-variants/lite (tv), shared types
      primitives/                Layer 2: pure MinisProvider, MinisPortal, Floating UI root wiring, host-back binder context
      navigation/                Layer 3: NavigationAdapter, BackButton bridge, router-tanstack
      hooks/                     Shared hooks (grows on demand)
      components/ui/             Layer 4: UI components (Typography first)
      unibridge/                 Optional entry: unibridge-aware MinisProvider and fromUnibridgeThemeColors
      index.ts                   Root barrel (no @unibridge/* imports)
  storybook/                     @macrox-pro/minis-storybook (Storybook 11 workbench; every story)
apps/
  playground/                    @macrox-pro/minis-playground (Vite 8 + vite-plugin-pwa sandbox)
docs/                            AI workflow, anti-hallucination, ADRs, component spec template, llms.txt
.cursor/rules/                   Glob-scoped rules for progressive disclosure
```

## Layer Dependency DAG (Strictly Acyclic)

Imports may only point **downward** (higher layer → lower layer). Peer imports within Layer 4 (`components/ui/*`) are allowed only for the approved acyclic edges declared in component specs.

```text
Layer 4: components/ui/*          (UI components — catalog-first refinement; each row needs an approved spec)
            │
Layer 3: navigation/*             (NavigationAdapter, MinisBackButtonBridge, router-tanstack)
            │
Layer 2: primitives/*             (MinisProvider, MinisPortal, FloatingPortal root)
            │
Layer 1: lib/*                    (cn, tv via tailwind-variants/lite, shared types)
            │
Layer 0: styles/*                 (tokens.css, transitions.css, motion.css, minis.css)
```

Approved Layer 4 peer edges are `Toggle → Button`, `ToggleGroup → Toggle`, and
`ToggleGroup → ButtonGroup` (ADR 0037). Toggle renders Button to reuse its native
action element and focus treatment. ToggleGroup provides Toggle's nearest-group
context and renders ButtonGroup for the established joined layout. Button and
ButtonGroup do not import the toggle components, so these edges remain acyclic.

## Layer 0 — Styling & Token Bridge (`src/styles/`)

- **`tokens.css`:** Defines semantic CSS custom properties covering all 15 host palette slots (1:1 with Telegram WebApps `ThemeParams` and `@unibridge/core`'s `--ub-theme-*` slots) plus focus ring and safe-area insets:
  - Surfaces: `--minis-background`, `--minis-secondary-background`, `--minis-surface`, `--minis-header-background`, `--minis-bottom-bar`
  - Text & borders: `--minis-foreground`, `--minis-muted-foreground`, `--minis-subtitle`, `--minis-section-header`, `--minis-border`
  - Interactive & accents: `--minis-primary`, `--minis-primary-foreground`, `--minis-accent`, `--minis-accent-foreground`, `--minis-link`, `--minis-destructive`, `--minis-destructive-foreground`, `--minis-ring`
  - Safe areas: `--minis-safe-top`, `--minis-safe-right`, `--minis-safe-bottom`, `--minis-safe-left` (bridged to `--ub-safe-*` → `env(safe-area-inset-*, 0px)`)
  - Radius: `--minis-radius-control`, `--minis-radius-surface` (`rounded-control`, `rounded-surface`). Circles use Tailwind `rounded-full`; there is no circle token. Tailwind's own `rounded-*` scale is not redefined.
  - Size: `--minis-size-<family>-<step>` for families `control`, `avatar`, `icon` and steps `sm`, `md`, `lg`, mapped to `--spacing-<family>-<step>` (`h-control-md`, `min-h-control-md`, `size-avatar-md`, `size-icon-md`). Components default to `md`.
  - Spacing: `--minis-space-1..6` with defaults `0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.25rem`, `1.5rem` (ADR 0008, named classes in ADR 0010). Mapped to `--spacing-space-1..6`. Components consume the six-step layout scale with `gap-space-<n>`, `p-space-<n>`, and the other spacing utilities. Built-in Tailwind names such as `py-4` stay on the `--spacing` multiplier. The scale is for layout spacing; the control padding and gap tokens stay the geometry of Button, Input, Select, Textarea, Tag, and the adornment helper.
  - Elevation: `--minis-shadow-elevated` (raised cards), `--minis-shadow-overlay` (floating surfaces), `--minis-shadow-bar` (full-width chrome), each with light and dark defaults (ADR 0008, named classes in ADR 0010). Mapped to `--shadow-elevated`, `--shadow-overlay`, and `--shadow-bar`. Components read the role shadows with `shadow-elevated`, `shadow-overlay`, and `shadow-bar`.
  - Typography: `--minis-font-size-<role>` and `--minis-line-height-<role>` (rem) for roles `large-title`, `title-1`, `title-2`, `title-3`, `headline`, `text`, `subheadline-1`, `subheadline-2`, `caption-1`, `caption-2`, and weight steps `--minis-font-weight-1`, `--minis-font-weight-2`, `--minis-font-weight-3` (700, 600, 400; default step 3). Font size classes are `text-size-<role>`, except the `text` role, which uses `text-size-body` (`--text-size-body` → `--minis-font-size-text`). Line height is `leading-<role>`. Weight is `font-weight-<step>`. Do not add `text-<role>` classes: `cn` treats an unknown `text-<name>` as a color. Tailwind's own `text-sm`, `leading-normal`, and `font-bold` scales are not redefined.
  - Control state: `--minis-padding-control-<step>`, `--minis-gap-control-<step>`, `--minis-hover-fill-mix`, `--minis-hover-secondary-mix`, `--minis-pressed-brightness`, and `--minis-opacity-disabled`. Padding maps to `--spacing-padding-control-<step>` (`px-padding-control-<step>` and the other padding utilities). Gap maps to `--spacing-gap-control-<step>` (`gap-gap-control-<step>`). These keys are distinct from `--spacing-control-<step>`, which is the control size. Disabled opacity is `opacity-disabled`, including `disabled:`, `aria-disabled:`, `peer-disabled:`, and `has-[:disabled]:`. Pressed brightness is `active:brightness-pressed`. Hover fills read the mix tokens inside `color-mix(in oklch, ...)`.
  - Radius, size, typography, spacing, elevation, padding, gap, hover mix, and disabled opacity resolve `--minis-override-*` then `--minis-default-*`. There is no host tier. Radius, size, typography, spacing, and the control defaults are declared once on `:root` and are the same in light and dark; elevation has light and dark defaults. Pressed brightness uses the same two tiers; the light default is 0.92 and the dark default is 1.08. `MinisProvider` writes no radius, size, typography, spacing, elevation, or control-state override.
  - **Strict 3-tier precedence per color token:**
    1. Explicit Minis override (`--minis-override-*`, written by `<MinisProvider theme={...} accent={...} />`, where `theme` keys take priority over `accent` shorthand)
    2. Host dynamic palette (`--ub-theme-*` synced by `@unibridge/react`)
    3. Minis light/dark fallback defaults (`--minis-default-*` under `:root` and `.dark, [data-minis-theme='dark']`)
    - Exception: A forced `colorScheme` selects light/dark defaults only and does not clear host `--ub-theme-*` values; `accent-foreground`, `destructive-foreground`, and `ring` are outside the 15 host slots (override then Minis default; `ring` falls back to `--minis-accent`).
  - `@theme inline { ... }` maps these variables directly into Tailwind v4 utility namespaces (`bg-background`, `bg-secondary`, `bg-surface`, `bg-header`, `bg-bottom-bar`, `text-foreground`, `text-muted-foreground`, `text-subtitle`, `text-section-header`, `bg-primary`, `text-primary-foreground`, `text-accent`, `text-link`, `bg-destructive`, `border-border`, `ring-ring`, safe-area spacing utilities, radius utilities (`rounded-control`, `rounded-surface`), size utilities (`h-control-*`, `size-avatar-*`, `size-icon-*`), layout spacing (`py-space-4`, `gap-space-2`), control padding and gap (`px-padding-control-md`, `gap-gap-control-md`), elevation (`shadow-overlay`), type (`text-size-body`, `leading-text`, `font-weight-2`), `opacity-disabled`, and `brightness-pressed`).
- **`transitions.css`:** Directional CSS View Transition animations keyed by `html:active-view-transition-type(minis-push | minis-pop | minis-tab)`, automatically disabled under `@media (prefers-reduced-motion: reduce)`.
- **`motion.css`:** Overlay, accordion, snackbar, switch, and progress motion, plus the checked Checkbox mark. Motion is disabled under `@media (prefers-reduced-motion: reduce)`.
- **`minis.css` (exported as `@macrox-pro/minis/styles.css`):** Consumer entry combining `@source` (scanning published library JS), `tokens.css`, `transitions.css`, and `motion.css`. Consumer Tailwind v4 apps only need:
  ```css
  @import 'tailwindcss';
  @import '@macrox-pro/minis/styles.css';
  ```

## Layer 1 — Class Merging & Variant Engine (`src/lib/cn.ts`)

- Runtime `cn` and `twMerge` come from `cn/config` (`createCn` / `createTwMerge`, `shadcn-ui/cn` v0.5.x) with the named kit class groups, so `text-size-*` stays a font size next to a color class (ADR 0003, ADR 0010).
- `tv` is created via `createTV({ twMerge })` from `tailwind-variants/lite` (ADR 0003).
- Result: one single compiled Tailwind v4 merge engine shared by `cn(...)` and `tv(...)`, with full support for `slots`, `compoundSlots`, `extend`, `defineVariants`, and `VariantProps`.
- `cn build` is **never** run inside `packages/minis` because consumer utility classes are unknown at library build time.

## Layer 2 — Provider, Theming & Portal Primitives (`src/primitives/`)

- **`theme.ts`:** Typed theming helpers:
  - `MinisThemeOverrides` (semantic Minis color overrides), `MinisAccent` (`string` shorthand or structured `{ primary?, foreground?, text?, link?, ring? }`), `TelegramThemeParamsInput` (all 15 Telegram WebApps `ThemeParams` fields), `fromTelegramThemeParams()`, and `resolveMinisThemeCssVars()` producing `--minis-override-*` CSS variables.
- **`MinisProvider` (standalone root):**
  - Pure theme/scheme/portal provider with no `@unibridge/*` imports: props are `colorScheme`, `accent`, `theme`, `syncDocumentTheme`, `className`.
  - Resolves color scheme (`'light' | 'dark' | 'auto'`): explicit override → optional host scheme from the `/unibridge` seam → `window.matchMedia('(prefers-color-scheme: dark)')` → `'light'`.
  - Applies `data-minis-theme`, optional `.dark` class (for `document.documentElement` when syncing document theme), and scoped `--minis-override-*` variables to **both** the Minis root container AND the portal container (`[data-minis-portal-root]`) so portaled dialogs, sheets, popovers, and tooltips inherit the exact same theme, color scheme, and accent overrides.
- **Host-back binder context (`host-bridge.tsx`):**
  - Pure context consumed by `useHostBackButton`, `MinisBackButtonBridge`, and `TanStackBackButtonBridge`; the root default is a safe no-op (ADR 0015).
- **`MinisPortal` & `usePortalContainer`:**
  - Uses React DOM `createPortal` (and integrates cleanly with `@floating-ui/react`'s `<FloatingPortal root={container}>`) so future dialogs, sheets, popovers, and tooltips escape route transition containers (`overflow: hidden` / `transform`) while inheriting theme tokens and React context.
- **Optional unibridge integration (`@macrox-pro/minis/unibridge`, `src/unibridge/`):**
  - Exports the unibridge-aware `MinisProvider` (same existing props including `unibridge`) and `fromUnibridgeThemeColors()`.
  - Auto-mounts `<UnibridgeProvider>` with `safeArea={{ cssVars: true }}` and `theme={{ cssVars: true }}` defaults when no ancestor bridge exists, nests under an existing `<UnibridgeProvider>` (detected via `BridgeContext`, avoiding double providers), forwards `viewport`/`fallbacks`/`controls`, mirrors host scheme/colors, and supplies the guarded `useBackButton` binder.
  - `@unibridge/core` and `@unibridge/react` are optional peer dependencies; the root never imports this entry.

## Layer 3 — Navigation & Host Back Assignment (`src/navigation/`)

- **Router-agnostic core (`@macrox-pro/minis`):**
  - `NavigationAdapter`: `{ canGoBack: boolean; back(): void; pathname: string; direction: NavigationDirection }`.
  - `<MinisBackButtonBridge adapter={adapter} enabled={...} />`: binds `adapter.canGoBack` and `adapter.back()` to the optional host Back binder (ADR 0015). With `@macrox-pro/minis/unibridge` mounted the binder is unibridge's LIFO `useBackButton`; standalone it is a safe no-op. Because it is LIFO, overlays/modals mounted deeper in the tree naturally intercept back presses first before popping a route.
- **First-party TanStack Router adapter (`@macrox-pro/minis/router-tanstack`):**
  - `@tanstack/react-router` is an optional `peerDependency` so apps using another router pay zero cost.
  - `createMinisViewTransition()`: returns a `ViewTransitionOptions` object for TanStack Router's `defaultViewTransition`, dynamically computing `['minis-push']` vs `['minis-pop']` from history index / route depth across links, programmatic `navigate()`, and `history.back()` / `popstate`.
  - `createMinisHistory(options)`: selects `browser`, `hash`, or `memory` history cleanly for desktop/PWA vs constrained Mini App hosts, with optional `startParam` deep-link mapping.
  - `<TanStackBackButtonBridge />`: zero-boilerplate bridge reading `useCanGoBack()` and `router.history.back()` into `<MinisBackButtonBridge />`.

## Layer 4 — UI Components (`src/components/ui/`)

- Delivery is catalog-first refinement: land the named catalog first, then raise detail across every component together. Each pass covers the whole catalog. A row still needs its own approved spec before it is built. The named catalog is shipped; every form control follows the forms rule in `docs/forms.md` (ADR 0009). Do not invent APIs, tokens, or names. Plan files stay out of git. Layout export identifiers are locked: `Stack` and `FixedBar`; owner locked `Split` for the desktop menu-and-content layout. Safe-area spacing stays the existing `pt-safe-*` utilities. The Layout principle is locked: in-flow CSS, router-owned navigation, width-based adaptivity via media/container queries. The Layout spec is still open.
- Toggle's only component peer is Button. ToggleGroup depends on Toggle and ButtonGroup for its selection context, direct-item keyboard scope and joined layout; Button and ButtonGroup remain grouping/action leaves (ADR 0037). Other Layer 4 peer imports require their own approved spec and an acyclic path.
- Every future component follows `shadcn/ui` v4 conventions:
  - Component source stays in `packages/minis` (`src/components/ui/<name>.tsx`) with colocated tests (`<name>.test.tsx`). Every Storybook story lives in `packages/storybook` and imports components from `@macrox-pro/minis`.
  - React 19 direct `ref` via `React.ComponentProps<'...'>` (no `forwardRef`).
  - `data-slot="<part>"` on every rendered slot.
  - `tv(...)` recipes from `../../lib/cn` and `@floating-ui/react` + `<MinisPortal>` for floating/overlay parts.
  - Never animate `transform` on an element that positioning owns (a Floating UI floating element, a Tailwind `translate` utility). Animate an inner element instead; the float and dialog keyframes scale only.

## Packaging & Build

- **ESM-only** (`"type": "module"`, `"sideEffects": ["*.css"]`), Node `>=22.12.0`.
- **JS build:** Vite 8 library mode (`packages/minis/vite.config.ts`) with multiple entries (`index`, `router-tanstack`, `unibridge`) and Rolldown externals (`build.rolldownOptions.external`). The root and `router-tanstack` entries have zero `@unibridge/*` imports; `unibridge.js` is the optional integration entry. Static CSS files in `src/styles/` are copied to `dist/styles/` and exposed via `"./styles.css": "./dist/styles/minis.css"` (with `@source "../";` pointing at `dist/`).
- **Type declarations:** `tsc -p tsconfig.build.json` (`--emitDeclarationOnly` into `dist/types`) because `vite-plugin-dts` does not support TypeScript 7 (ADR 0002).
- **Storybook 11 (`packages/storybook`):** `@storybook/react-vite` with Tailwind v4, `@storybook/addon-docs`, `@storybook/addon-a11y`, and server-side docgen on TypeScript 7.1. Every Storybook story lives in `packages/storybook`. Component source stays in `packages/minis`.
- **Playground (`apps/playground`):** Vite 8 + React 19 + `@tailwindcss/vite` + `@unibridge/core/vite` + `vite-plugin-pwa` (autoUpdate) + `@tanstack/react-router` consuming `@macrox-pro/minis`.
