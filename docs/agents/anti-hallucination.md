# Anti-Hallucination & Strict Boundaries

This document defines hard guardrails that prevent guessing, fabricated APIs, and unrequested scope expansion.

## 1. No Unrequested Components (Hard Rule)

- `packages/minis/src/components/ui/` holds only the catalog exports listed in `docs/llms.txt`.
- Agents MUST NEVER invent, scaffold, or sneak in UI components (Button, Input, Card, Dialog, Sheet, Badge, etc.), extra variants, or speculative design tokens that are not explicitly specified in an approved task spec. Adding a component that is not a locked catalog row is out of scope.
- Even when building a playground demo route or a Storybook foundation story, use plain semantic HTML elements styled with Minis token utilities — never create fake or placeholder UI components under `src/components/ui/`.

## 2. Stop and Ask Triggers (Hard Rule)

Pause immediately and ask the human owner before writing code whenever any of the following is missing or ambiguous:

- **Visual / behavioral references** for a requested UI component (anatomy, states, spacing, interaction model).
- **Variant axes or values** (e.g., whether a component has `size: 'sm' | 'md' | 'lg'` or `variant: 'solid' | 'ghost'`).
- **New semantic tokens** beyond the documented theme/safe-area set in `src/styles/tokens.css`.
- **Platform-specific Mini App behavior** (e.g., whether an action should use native `@unibridge/react` `useMainButton` / `useDialog` vs in-app UI, or trigger haptics).
- **New runtime dependencies** (requires an ADR in `docs/decisions/`).

## 3. Source-of-Truth Hierarchy

Use [root rules](../../AGENTS.md) for instruction precedence. Separate requested behavior from shipped behavior. Check each fact against the appropriate source.

1. **Explicit owner request, approved task spec and supplied references** (highest priority for product intent).
2. **Local codebase & installed `node_modules` declarations (`*.d.ts`, `package.json`)** (highest priority for exact APIs and types).
3. **Official documentation, machine-readable `llms.txt`, and live `npm view` metadata:**
   - Tailwind Variants docs for agents: `https://www.tailwind-variants.org/llms.txt` and `/docs/{slug}.md`
   - `shadcn-ui/cn`: `https://github.com/shadcn-ui/cn`
   - Tailwind CSS v4: `https://tailwindcss.com/docs`
   - Floating UI React: `https://floating-ui.com/docs/react`
   - `@unibridge/react` & `@unibridge/core`: `https://github.com/macrox-pro/unibridge`
   - Telegram WebApps `ThemeParams`: `https://core.telegram.org/bots/webapps#themeparams`
4. **Never guess.** If a detail cannot be verified with available tools, mark it `UNVERIFIED` and ask or verify before writing dependent code.

Treat `docs/llms.txt` as an index. For public changes, check names, props, defaults, slot precedence and token mappings against source, tests and examples. Update the index in the same change. The export-name test cannot validate behavioral descriptions. If approved intent differs from shipped behavior, flag the discrepancy before changing the contract.

## 4. Library-Specific Anti-Footgun Checks

- **Class merging:** Always import `cn`, `tv`, `defineVariants`, `VariantProps` from `src/lib/cn.ts` (never raw `tailwind-variants`, `tailwind-merge`, or `clsx`). Never run `cn build` inside `packages/minis`.
- **Tailwind v4 scanning:** Never construct Tailwind class names dynamically via string concatenation (e.g. `` `bg-${color}-500` ``). Always write complete static class strings inside `tv(...)` recipes.
- **Floating UI tests:** Always flush microtasks (`await act(async () => {})`) after mounting positioned floating elements in Vitest/Testing Library tests.
- **TypeScript 7 declarations:** Never add `vite-plugin-dts` — declarations are built with `tsc --emitDeclarationOnly -p tsconfig.build.json`.
- **Verification before claims:** Report individual commands only when run. Claim full implementation verification only after the [harness](harness.md) passes.
