# ADR 0007: Prettier sorts Tailwind classes

Status: accepted

Context: Prettier 3 is the format gate (`yarn format`, then `prettier --check` inside
`yarn verify`). Tailwind CSS v4 utilities here include semantic colors and safe-area
spacing from `src/styles/tokens.css`. Hand-ordered class strings drift. Unibridge formats
with Prettier and does not use
[`prettier-plugin-tailwindcss`](https://github.com/tailwindlabs/prettier-plugin-tailwindcss),
because it does not ship a Tailwind stylesheet. Minis does.

Decision: Depend on `prettier-plugin-tailwindcss` (dev dependency, Prettier 3, loaded
last). Point `tailwindStylesheet` at `./packages/storybook/.storybook/storybook.css`, the entry that imports
`tailwindcss` and the library source stylesheet
(`packages/minis/src/styles/minis.css`). Do not point the plugin at
`dist/styles/minis.css`: that file is build output and does not import Tailwind itself.
Sort classes in `className` and in `cn`, `tv`, and `defineVariants` calls
(`tailwindFunctions`).

Consequences: `yarn format` rewrites class order, including `pt-safe-top` and
`bg-background`, using the Tailwind v4 order from that stylesheet. The plugin sorts
classes inside each string; it does not reorder function arguments, so `cn` conflict
resolution (later argument wins) stays intact. Another Prettier plugin that also claims
the class-sorting API must be listed before `prettier-plugin-tailwindcss`.
