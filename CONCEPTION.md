# CONCEPTION

## Problem

Mini Apps run inside host super-apps (Telegram, VK including OK, MAX) as well as standalone mobile PWAs and desktop browsers. While [`@unibridge/react`](https://github.com/macrox-pro/unibridge) unifies the host bridge (launch data, lifecycle, theme colors, safe areas, haptics, host controls), teams still rebuild the same interface foundation for every app: host-synced design tokens, safe-area plumbing, clipped-scroll-safe portals and overlays, back-button-integrated navigation with smooth transitions, and accessible UI components that feel native on mobile yet ergonomic on desktop.

## Product

`@macrox-pro/minis` is a TypeScript + React UI Kit and SDK for building Mini Apps interfaces.

- **Standalone UI with optional `@unibridge/react` integration:** The root package is a plain React UI kit (no `@unibridge/*` requirement). The optional `@macrox-pro/minis/unibridge` entry composes `<UnibridgeProvider>`, safe-area CSS variables (`--ub-safe-*`), host theme CSS variables (`--ub-theme-*`), and LIFO host controls (`useBackButton`, `useMainButton`, `useDialog`, `<ControlSlot>`) rather than reimplementing platform bridges.
- **Dual-first UX (Mobile Mini App + Desktop/PWA):** Mobile-friendly touch ergonomics, safe areas, back-button stack integration, and directional page transitions — paired with first-class URL routing, deep links, keyboard accessibility, and responsive desktop layouts.
- **Modern Tailwind v4 + Variant Architecture:** CSS-first `@theme inline` design tokens, `cn` (`shadcn-ui/cn`) for fast Tailwind v4 class merging, `tailwind-variants/lite` for typed multi-slot recipes, `@floating-ui/react` for positioning/interactions/focus management, and `shadcn/ui` v4 naming and `data-slot` conventions.

## Principles

1. **Standalone theming with explicit overrides.** The root `<MinisProvider>` resolves `auto` from `prefers-color-scheme`; the optional `/unibridge` provider also follows host palettes (e.g., Telegram `ThemeParams` synced as `--ub-theme-*`). Explicit `accent` / `theme` overrides take highest precedence (and propagate to portals), and full light/dark fallbacks guarantee consistent visuals on VK, MAX, and desktop browsers.
2. **Router-agnostic core, opinionated first-party adapter.** UI components never import a specific router or `@unibridge/*`. Navigation integrates through a small `NavigationAdapter` contract, with a first-party TanStack Router adapter (`@macrox-pro/minis/router-tanstack`) for directional View Transitions and optional host Back syncing through the `/unibridge` provider.
3. **Accessible by default.** Portals, focus trapping, dismissal, ARIA roles, keyboard support, and `prefers-reduced-motion` are built into the foundation.
4. **Catalog-first refinement.** Land the named catalog first, then raise detail across every component together. Each pass covers the whole catalog. A row still needs its own approved specification from real references before it is built. Do not invent APIs, tokens, or names. Plan files stay out of git.
5. **Single fast merge engine.** `cn` + `tailwind-variants/lite` share one Tailwind v4 conflict resolver with zero duplicate merge tables.
6. **Modern ESM toolchain only.** React 19, TypeScript 7, Vite 8 (Rolldown), Tailwind CSS v4.3+, Storybook 11, Yarn 4 (`nodeLinker: node-modules`).

## Non-Goals

- Reimplementing platform bridge detection or native SDK adapters (that belongs to `@unibridge/core` and `@unibridge/react`), or wrapping host capabilities such as haptics, closing confirmation, viewport, and fullscreen in Minis runtime APIs.
- Bundling a precompiled standalone CSS build for non-Tailwind consumers (consumers use Tailwind CSS v4 and `@import "@macrox-pro/minis/styles.css"`).
- Supporting legacy Tailwind v3, CommonJS, React <19, or Yarn PnP.
- Inventing APIs, tokens, or names that are not in an approved specification.

## AI-First Development Model

Development is driven by AI agents under a human owner using four pillars:

- **Graph:** Every feature or component moves through an explicit state DAG with human approval before implementation (`docs/agents/workflow.md`).
- **Loop:** Deterministic verification via `yarn verify` with bounded retries and evidence-only completion (`docs/agents/harness.md`).
- **Context Compression:** Lean root `AGENTS.md`, scoped `.cursor/rules/*.mdc`, and `docs/llms.txt` keep agent context small and accurate.
- **Anti-Hallucination:** Hard Stop-and-Ask boundaries, mandatory extended planning (`docs/plans/component-spec-template.md`), and zero unrequested components (`docs/agents/anti-hallucination.md`).
