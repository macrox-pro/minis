# ADR 0003: Single Tailwind v4 merge engine via cn and tailwind-variants/lite

Status: accepted

Context: `@macrox-pro/minis` uses `cn` (`shadcn-ui/cn`) to merge classes and
`tailwind-variants` for typed multi-slot recipes. The default `tailwind-variants` entry
bundles its own merge table, which would ship a second Tailwind merge engine next to `cn`.
`shadcn-ui/cn` warns against `cn build` inside a published library because consumer
utilities are unknown at library build time. Unibridge does not make this choice; it
ships no UI kit.

Decision:

- Import runtime `{ cn, twMerge }` from `'cn'`. Never run `cn build` in `packages/minis`.
- Import `{ createTV, defineVariants, type VariantProps }` only from
  `'tailwind-variants/lite'` in `packages/minis/src/lib/cn.ts`, and export
  `tv = createTV({ twMerge })`.
- Library code imports `cn`, `tv`, `defineVariants`, and `VariantProps` only from
  `src/lib/cn.ts`.

Consequences: One compiled Tailwind v4 merge engine. Published classes stay compatible
with consumer utilities. Source class order is
[ADR 0007](0007-prettier-tailwind.md).
