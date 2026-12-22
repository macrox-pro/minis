# ADR 0010: Named kit token classes

Status: accepted

Context: Catalog class strings read `--minis-*` tokens through Tailwind arbitrary
syntax (`py-(--minis-space-4)`, `shadow-(--minis-shadow-overlay)`,
`text-(length:--minis-font-size-text)`). Color, radius, size, and safe-area tokens
already ship named utilities (`bg-surface`, `rounded-control`, `h-control-md`,
`pt-safe-top`). ADR 0008 locked spacing and elevation to arbitrary classes and no
`@theme inline` keys. Built-in Tailwind names such as `py-4` must stay on the
`--spacing` multiplier. Default `cn` treats an unknown `text-<name>` as a color, so
a font-size class named `text-text` or `text-body` would drop next to a color class.

Decision: Keep every `--minis-*` CSS variable. Map the remaining token categories
to named kit utilities in `@theme inline`:

- Layout spacing: `--spacing-space-1..6` → `--minis-space-1..6`. Classes such as
  `py-space-4` and `gap-space-2`.
- Elevation: `--shadow-elevated`, `--shadow-overlay`, `--shadow-bar`. Classes
  `shadow-elevated`, `shadow-overlay`, `shadow-bar`.
- Control padding: `--spacing-padding-control-<step>` → `--minis-padding-control-<step>`.
  Classes such as `px-padding-control-md`. Do not reuse `--spacing-control-*`.
- Control gap: `--spacing-gap-control-<step>` → `--minis-gap-control-<step>`.
  Classes such as `gap-gap-control-md`.
- Font size: `--text-size-<role>`, except the `text` role, which is
  `--text-size-body` → `--minis-font-size-text`. Classes `text-size-title-1`,
  `text-size-body`. Do not add `text-<role>` names.
- Line height: `--leading-<role>` → `--minis-line-height-<role>`. Classes such as
  `leading-text`.
- Font weight: `--font-weight-weight-<step>` → `--minis-font-weight-<step>`.
  Classes `font-weight-1`, `font-weight-2`, `font-weight-3`.
- Disabled opacity: `--opacity-disabled` → `--minis-opacity-disabled`. Class
  `opacity-disabled`, including `disabled:`, `aria-disabled:`, `peer-disabled:`,
  and `has-[:disabled]:`.
- Pressed brightness: `--brightness-pressed` → `--minis-pressed-brightness`.
  Class `active:brightness-pressed`.

`src/lib/cn.ts` builds `cn` and `twMerge` with `createCn` / `createTwMerge` from
`cn/config` and registers these names, so font size survives a color class and a
caller override replaces the kit class. `cn build` stays forbidden.

Leave arbitrary the cases that have no token: hover `color-mix`, adornment padding
`calc`, AvatarStack overlap `calc`, Switch width `calc`, Radio and Banner
gradients, Dialog `calc` without a variable, and JavaScript reads of CSS variables.

Consequences: Public class names change. CSS variable names and values do not.
ADR 0008 token definitions stay. Components, stories, tests, and the styling
contract use the named classes.
