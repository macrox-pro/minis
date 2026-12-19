# CONCEPTION

## Problem

Mini Apps run inside host super-apps (Telegram, VK including OK, MAX) as well as standalone mobile PWAs and desktop browsers. While [`@unibridge/react`](https://github.com/macrox-pro/unibridge) unifies the host bridge (launch data, lifecycle, theme colors, safe areas, haptics, host controls), teams still rebuild the same interface foundation for every app: host-synced design tokens, safe-area plumbing, clipped-scroll-safe portals and overlays, back-button-integrated navigation with smooth transitions, and accessible UI components that feel native on mobile yet ergonomic on desktop.

## Product

`@macrox-pro/minis` is a TypeScript + React UI Kit and SDK for building Mini Apps interfaces.

- **Layer over `@unibridge/react`:** Composes `<UnibridgeProvider>`, safe-area CSS variables (`--ub-safe-*`), host theme CSS variables (`--ub-theme-*`), and LIFO host controls (`useBackButton`, `useMainButton`, `useDialog`, `<ControlSlot>`) rather than reimplementing platform bridges.
- **Dual-first UX (Mobile Mini App + Desktop/PWA):** Mobile-friendly touch ergonomics, safe areas, back-button stack integration, and directional page transitions — paired with first-class URL routing, deep links, keyboard accessibility, and responsive desktop layouts.
- **Modern Tailwind v4 + Variant Architecture:** CSS-first `@theme inline` design tokens, `cn` (`shadcn-ui/cn`) for fast Tailwind v4 class merging, `tailwind-variants/lite` for typed multi-slot recipes, `@floating-ui/react` for positioning/interactions/focus management, and `shadcn/ui` v4 naming and `data-slot` conventions.

## Principles

1. **Bridge-aware theming with explicit overrides.** Host theme palettes (e.g., Telegram `ThemeParams` synced as `--ub-theme-*` by `@unibridge/react`) style tokens automatically, explicit `accent` / `theme` overrides on `<MinisProvider>` take highest precedence (and propagate to portals), and full light/dark fallbacks guarantee consistent visuals on VK, MAX, and desktop browsers.
2. **Router-agnostic core, opinionated first-party adapter.** UI components never import a specific router. Navigation integrates through a small `NavigationAdapter` contract, with a first-party TanStack Router adapter (`@macrox-pro/minis/router-tanstack`) for directional View Transitions and automatic `@unibridge/react` `useBackButton` syncing.
3. **Accessible by default.** Portals, focus trapping, dismissal, ARIA roles, keyboard support, and `prefers-reduced-motion` are built into the foundation.
4. **Catalog-first refinement.** Land the named catalog first, then raise detail across every component together. Each pass covers the whole catalog. A row still needs its own approved specification from real references before it is built. Do not invent APIs, tokens, or names. Plan files stay out of git.
5. **Single fast merge engine.** `cn` + `tailwind-variants/lite` share one Tailwind v4 conflict resolver with zero duplicate merge tables.
6. **Modern ESM toolchain only.** React 19, TypeScript 7, Vite 8 (Rolldown), Tailwind CSS v4.3+, Storybook 11, Yarn 4 (`nodeLinker: node-modules`).

## Non-Goals

- Reimplementing platform bridge detection or native SDK adapters (that belongs to `@unibridge/core` and `@unibridge/react`).
- Bundling a precompiled standalone CSS build for non-Tailwind consumers (consumers use Tailwind CSS v4 and `@import "@macrox-pro/minis/styles.css"`).
- Supporting legacy Tailwind v3, CommonJS, React <19, or Yarn PnP.
- Inventing APIs, tokens, or names that are not in an approved specification.

## AI-First Development Model

Development is driven by AI agents under a human owner using four pillars:

- **Graph:** Every feature or component moves through an explicit state DAG with human approval before implementation (`docs/agents/workflow.md`).
- **Loop:** Deterministic verification via `yarn verify` with bounded retries and evidence-only completion (`docs/agents/harness.md`).
- **Context Compression:** Lean root `AGENTS.md`, scoped `.cursor/rules/*.mdc`, and `docs/llms.txt` keep agent context small and accurate.
- **Anti-Hallucination:** Hard Stop-and-Ask boundaries, mandatory extended planning (`docs/plans/component-spec-template.md`), and zero unrequested components (`docs/agents/anti-hallucination.md`).
