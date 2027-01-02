# Spacing, sizes and typography

Use [tokens.css](../packages/minis/src/styles/tokens.css) for theme defaults and the [catalog](./components/README.md) for the components that accept `size`. The tables show CSS pixels at a 16px root with no theme overrides. The underlying values use rem.

## Layout

The six steps `space-1` through `space-6` default to **4, 8, 12, 16, 20 and 24px**. Apply the same step to related gaps, padding and margins. For example, `p-space-4` gives a container 16px of padding, `gap-space-2` separates its children by 8px and `mt-space-3` adds 12px above it. Prefer a parent gap for a row or column so the last child has no extra outer margin.

- `Stack` uses gaps of 8, 12 and 16px for `sm`, `md` and `lg`. The default is `md`.
- `Card` pairs padding of 12, 16 and 20px with gaps of 8, 8 and 12px. Its `padding="none"` removes both.
- `NavBar` uses a `min-h-control-lg` row (48px floor) with `px-space-3` (12px), `py-space-2` (8px), and `gap-space-2` (8px) below `md`; from `md` the horizontal padding is `px-space-4` (16px) and the gap is `gap-space-3` (12px). With the default 40px `IconButton` `md` controls and `py-space-2`, the row resolves to 56px. The full-width bar root has no corner radius and adds horizontal safe-area padding only; an app-composed back control in `leading` uses the existing `IconButton` `md` (40px, `rounded-control`, 20px icon).
- `rounded-control` and `rounded-surface` default to 8 and 12px. Circular shapes use `rounded-full`. `Checkbox` intentionally uses a 4px (`0.25rem`) mark radius inside its control; keep that documented visual exception rather than rounding the check mark to the 8px control radius.
- Safe-area offsets come from the host or browser. Keep them separate from layout spacing.

Compare the six steps in Storybook under **Foundation → Tokens & Portal → Spacing**. The bars use the active theme. Their labels show the defaults.

## Component sizes

The 15 sized components default to `md`. The step selects a value within a family. An icon and a control with the same step have different dimensions.

| Measurement              |  sm |  md |  lg |
| ------------------------ | --: | --: | --: |
| Control min-height       |  32 |  40 |  48 |
| Control padding per side |  12 |  16 |  20 |
| Control gap              |   8 |   8 |  12 |
| Icon side                |  16 |  20 |  24 |
| Avatar side              |  24 |  40 |  48 |
| Button label font size   |  15 |  16 |  17 |

- `Button`, `Input`, `NativeSelect`, `Select`, `MultiSelect`, `DateInput`, `TimeInput` and `DatePicker` use the control size as a minimum-height floor and share horizontal padding where they are fields. Fields keep 17px text at all three sizes. An adornment reserves its icon width and gap on the corresponding side. MultiSelect's `chipsPlacement="below"` keeps the field on that floor and lets the chip row add only the height its wrapped content needs.
- `IconButton` and `PinInput` cells keep square control sizes and do not shrink inside flex layouts. `MultiSelect` chip Remove actions use a 32px square `IconButton` with a 16px glyph at every field size. `Checkbox` and `Radio` use the icon scale. `Switch` has separate track and thumb geometry.
- `Avatar` and `AvatarStack` use the avatar scale. The stack overlap is one fifth of the avatar size.
- `Tag` uses control height, small control padding and Caption level 1; standalone Tag content has no built-in remove action. `Badge` counts use icon heights, while dots have their own diameters.
- `Slider` scales the row and optional icons. The thumb stays at the medium icon size. `Spinner` scales its ring SVG with the `sm`/`md`/`lg` square control box (32/40/48px) and uses `shrink-0` so flex rows cannot squash it, in every loading, success and error state. `children` stays centered in an inset circular slot that clips and constrains oversized content. `CircularProgress` uses the control scale for its ring box.
- `Cell` uses a 16px `gap-space-4` between the leading content, copy and trailing content. Its subtitle uses Caption 1 at 13px with a 20px line height; the copy stays grouped when the leading icon or media wraps.
- `Textarea` uses native `rows`, a minimum height of one large control, medium horizontal padding and small vertical padding.

Control padding and gaps have independent theme overrides. Use `px-padding-control-md` and `gap-gap-control-md` in a control recipe even where the default pixels match a layout step. `min-h-control-*` sets a floor: larger text, wrapping content and browser zoom can grow the control beyond 32, 40 or 48px. With `cn` or `tv`, a later `min-h-12` replaces `min-h-control-md` while `sm:min-h-control-md` still applies at its breakpoint. A fixed `h-*` utility sets an explicit height and can prevent content from growing; use `min-h-*` when the control should grow.

## Table geometry

`Table` keeps native table layout and gives uncustomized `th` and `td` cells
12px padding (`p-space-3`). Interactive `TableHead` cells use a 48px minimum
control row, preserve the same 12px horizontal and vertical padding, and place
sort and filter controls inside that row. `TableFooter` adds a top border and
secondary surface; its native `th scope="row"` and `td` cells keep their table
semantics. For narrow screens, put the table in a named, focusable
`overflow-x-auto` region so horizontal scrolling stays reachable by keyboard.

## Typography

Choose the role in **Typography → Overview**. Keep its font size and line height together. The weight steps `1`, `2` and `3` map to 700, 600 and 400.

| Role          | Font size / line height | Utilities                                       |
| ------------- | ----------------------- | ----------------------------------------------- |
| LargeTitle    | 34 / 42                 | `text-size-large-title leading-large-title`     |
| Title 1       | 28 / 36                 | `text-size-title-1 leading-title-1`             |
| Title 2       | 24 / 32                 | `text-size-title-2 leading-title-2`             |
| Title 3       | 20 / 24                 | `text-size-title-3 leading-title-3`             |
| Headline      | 19 / 28                 | `text-size-headline leading-headline`           |
| Subheadline 1 | 16 / 24                 | `text-size-subheadline-1 leading-subheadline-1` |
| Subheadline 2 | 15 / 22                 | `text-size-subheadline-2 leading-subheadline-2` |
| Text          | 17 / 26                 | `text-size-body leading-text`                   |
| Caption 1     | 13 / 20                 | `text-size-caption-1 leading-caption-1`         |
| Caption 2     | 11 / 16                 | `text-size-caption-2 leading-caption-2`         |

## References

[Radix Themes](https://www.radix-ui.com/themes/docs/theme/spacing) uses one spacing scale for margins and padding. [VKUI](https://vkui.io/components/typography/) groups typography by text role. Minis follows those conventions with its own values and component contracts.
