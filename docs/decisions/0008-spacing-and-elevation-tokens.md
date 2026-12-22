# ADR 0008: Spacing scale and elevation tokens

Status: accepted. Class consumption is superseded by [ADR 0010](0010-named-kit-token-classes.md). Token names, values, and precedence stay.

Context: The catalog had no layout spacing scale and no elevation token. Components
laid out with the Button control tokens (`--minis-gap-control-*`,
`--minis-padding-control-*`) as generic spacing, which made `Stack gap="sm"` and
`gap="md"` render identically (`--minis-default-gap-control-sm` and `-md` are both
`0.5rem`) and tied unrelated components to Button geometry. No `shadow-*` class
existed, so the `Card` variant named `elevated` carried the same flat look as
`surface`. Mini App kits ship role-based elevation: VKUI Cards use
`--vkui--elevation3` for the shadow mode, and Telegram UI Cards use a two-layer
ambient shadow.

Decision: Add two scheme-aware token categories to `src/styles/tokens.css`, both
following the existing `--minis-override-*` then `--minis-default-*` precedence with
no `--ub-theme-*` tier and no `@theme inline` keys:

- Spacing scale: `--minis-space-1..6` with defaults `0.25rem`, `0.5rem`, `0.75rem`,
  `1rem`, `1.25rem`, `1.5rem`. Components consume the scale through the
  arbitrary-value syntax (`gap-(--minis-space-2)`, `p-(--minis-space-4)`). The
  scale is for layout spacing; the control padding and gap tokens remain the
  geometry of Button, Input, Select, Textarea, Tag, and the adornment helpers.
- Elevation roles: `--minis-shadow-elevated` (raised cards), `--minis-shadow-overlay`
  (floating surfaces), `--minis-shadow-bar` (full-width chrome). Components consume
  them as `shadow-(--minis-shadow-<role>)`. Light and dark defaults differ; the
  dark defaults lean on stronger black layers because ambient contrast is lower.

Consequences: Layout spacing moves off the Button tokens across the catalog, which
changes computed paddings and gaps (each component names its new step in the catalog
consistency pass). Shadows become overridable per role for hosts that need flatter or
stronger elevation. `.cursor/rules/styling-and-tokens.mdc` documents the consumption
syntax. ADR 0010 replaces the arbitrary-value class syntax with named kit utilities
and keeps the `--minis-*` variables.
