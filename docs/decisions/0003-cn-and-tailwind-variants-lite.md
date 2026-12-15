# ADR 0003: Single Tailwind v4 Merge Engine via `cn` + `tailwind-variants/lite`

Status: accepted

## Context

`@macrox-pro/minis` uses `cn` (`shadcn-ui/cn`, v0.5.x) for class concatenation/merging and `tailwind-variants` (v4.1.x) for typed multi-slot component recipes. The default `tailwind-variants` entry bundles its own merge table, which would ship two separate Tailwind merge engines if imported alongside `cn`. Separately, `shadcn-ui/cn` explicitly warns against running `cn build` inside published component libraries because consumer utility classes are unknown at library build time.

## Decision

1. Import runtime `{ cn, twMerge }` from `'cn'` (never run `cn build` in `packages/minis`).
2. Import `{ createTV, defineVariants, type VariantProps }` exclusively from `'tailwind-variants/lite'` in `packages/minis/src/lib/cn.ts` and bind `export const tv = createTV({ twMerge })`.
3. All library code imports `cn`, `tv`, `defineVariants`, and `VariantProps` solely from `src/lib/cn.ts`.

## Consequences

- Single compiled Tailwind v4 merge engine (30× faster than `clsx` + `tailwind-merge`) with zero duplicate merge tables.
- Full consumer class compatibility when published to npm.
