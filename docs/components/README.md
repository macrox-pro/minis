# Component Catalog — `@macrox-pro/minis`

The **group taxonomy** is locked. The **design decisions** in this README are locked. Remaining component APIs, concrete visuals, and token values are not. This folder is not permission to implement.

Delivery is **catalog-first refinement**, the same rule as in `AGENTS.md`: land the named catalog first, then raise detail across every component together. Each pass covers the whole catalog. A component is still implemented only from an approved spec (`docs/plans/component-spec-template.md`). Do not invent APIs, tokens, or names.

| Field                | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Taxonomy             | **Locked** — purpose-first, nine groups (2026-12-18)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Design               | **Locked** — owner decisions (2026-12-19, extended 2026-12-20) in **Locked design decisions** below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| What is locked       | The groups below, their purposes, the Collections / Display / Feedback split, the exclusions, the cross-cutting rules, and the design decisions recorded below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| What is not locked   | Remaining export names, unspecified props, concrete token values, remaining visuals, and build order. Illustrative roles and locked design decisions are not a queue.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Delivery             | **Catalog-first refinement** — land the named catalog first, then raise detail across every component together. Each pass covers the whole catalog. A component is still implemented only from an approved spec. Do not invent APIs, tokens, or names.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Component code       | `packages/minis/src/components/ui/` holds the named catalog at a 40% behavior pass: each export has usable state, keyboard, selection, form value, open/close, dates, or rows the owner can try in Storybook. Includes `ProseList`, `CalendarStrip`, `Timeline`, `Card`, `Banner`, `Table`, `Stack`, and `FixedBar`. `Image` accepts locked `fit` `cover` \| `contain`; the default `fit` stays unlocked. Storybook includes forms `react-hook-form` and TanStack Table integration stories. Overlays acquire the optional host Back through the shared binder context (`DialogSurface` for Modal/Sheet/ActionSheet, click-mode `FloatingSurface` for Popover; no-op standalone). |
| Group files          | Analytics, one file per group, only when that group is taken into research. Today: [`typography.md`](./typography.md) and [`layout.md`](./layout.md). This lock does not add files.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Language             | English                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Where the lock lives | This README. `docs/decisions/` records toolchain and architecture choices, not UI taxonomy or catalog design, so there is no catalog ADR.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

Owner confirmation of this taxonomy and of the design decisions below is the decision. Rows inside a group file stay proposals until that group's spec is approved.

---

## Locked groups

Group by **primary purpose**. An ambiguous component gets one home. Do not merge Collections with Display or Feedback. Do not revive a "Lists & content" group.

| #   | Group       | Primary purpose       | Illustrative roles (not a build queue)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --- | ----------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Typography  | Text hierarchy        | `LargeTitle`, `Title`, `Headline`, `Subheadline`, `Text`, `Caption` — analytics in [`typography.md`](./typography.md); exports shipped (see typography.md). Article roles: `Prose`, `Code`, `Blockquote`; article lists (`ProseList`, export locked 2026-12-20)                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2   | Actions     | Trigger work          | `Button`, `IconButton`, `ButtonGroup`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 3   | Forms       | Enter / choose values | `Input`, `Textarea`, `Checkbox`, `Radio`, `Switch`, `NativeSelect`, `Select`, `MultiSelect`, `Slider`, `Field`, `Label`, `Form`, `PinInput`, `CalendarStrip`, `Calendar`, `CalendarRange`, `DatePicker`, `DateInput`, `TimeInput`, `TimePicker`, `ColorPicker`                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 4   | Collections | Browse / pick rows    | `List`, `Cell`, `Section`, `Accordion`, `Timeline`, `Steps`, `TreeView`. Article lists do not reuse `List`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 5   | Display     | Media / meta          | `Avatar`, `AvatarStack`, `Image`, `Badge`, `Tag`, `AspectRatio`. `Card` sits here **provisionally** (open). `Banner` sits here or in Feedback by its primary purpose (locked rule, see below). `Table` with `TableHead` and `TableFooter` parts is locked here (see below)                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 6   | Feedback    | State                 | `Spinner`, `Progress`, `CircularProgress`, `Skeleton`, `Snackbar`, `Placeholder`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 7   | Overlays    | Temporary surfaces    | `Modal`, `Sheet`, `ActionSheet`, `Popover`, `Tooltip`, `Dropdown`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 8   | Navigation  | Move within the app   | `Tabs`, `Tabbar`, `SegmentedControl`, `Breadcrumbs`, `Pagination`, `Link`. Not host Header or Back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 9   | Layout      | Structure space       | Layout principle locked 2026-12-20 (see below). Export identifiers locked: `Stack`, `FixedBar` (2026-12-20). Owner locked `Split` on 2026-12-21 as the desktop layout with menu and content. `menuPosition` is `start` \| `end` (default `start`). Below `md` the caller menu sits at the bottom. Safe-area spacing stays the existing `pt-safe-*` utilities in styles; no component. `NavBar` (owner-approved export identifier) is the adaptive top bar built on `FixedBar` with caller-owned `leading`, `title`, and `actions` slots; host fallback controls stay app-owned through `ControlSlot` (ADR 0006, ADR 0013 update). The Layout spec for `Stack` and `FixedBar` is still open. |

**Owner-approved display-only naming exception (2026-12-29):** the locked group id stays `navigation` and public exports stay unchanged; the docs display title changed from `Navigation (in-app)` to `Navigation` with concise purpose copy.

**Actions.** In-app triggers only. A primary bottom call to action stays on the host MainButton or SecondaryButton when the host provides it ([ADR 0006](../decisions/0006-headless-host-controls.md)).

**Navigation.** Moves between places inside the app. Adaptive split (one URL tree, stack when narrow, list and detail side by side at or above 840px) stays that navigation goal ([ROADMAP](../plans/ROADMAP.md), [ADR 0004](../decisions/0004-routing-adapter-and-tanstack.md)). It is not a Panels group and not a Layout component created from this lock.

**Layout.** Structures space. It does not own host `Header`, `Back`, or bottom host buttons; it may host the in-app bar with caller-owned slots, while host fallback controls stay app-owned through `ControlSlot`. The locked principle is in **Locked design decisions**.

---

## Named candidates

Recorded so later specs have a home. Not a build queue. No code, stories, or group files are added for them here.

### Section — Collections

A titled group of content: a heading plus the rows or blocks that belong under it, so a screen can scan several labeled sets. First-class Collections candidate because the title exists to name a set you browse, in the same family as `List` and `Cell`. The owner found Telegram UI's Section convenient for that role. This catalog does not copy Telegram visuals, spacing, or structure.

### Vertical Timeline — Collections

A vertical sequence of events, read in order. Primary purpose is browsing that ordered set, so it sits with `List` and `Cell`. It is not Feedback (it is not a transient status), not Display (it is not one media or meta object), and not Navigation (it does not move to another place in the app). Export name: `Timeline`.

### Steps — Collections

A vertical list of stages. Each stage has a title and optional description. `mode` shows every stage, opens one description at a time, or opens from `current`. `Timeline` stays the event line. Export name: `Steps`. Item type: `StepsItem`.

### Horizontal calendar — Forms

A horizontal **date strip**, not a month grid. Each cell shows a short weekday and the day-of-month. Pressing a day commits the controlled `date` through `onChange`. Native overflow scrolling moves the strip; the swipe does not change the selected date. `scroll` defaults to `true` and hides the scrollbar. Edge scroll keeps the browse position. `scroll={false}` shows exactly `days` dates centered on `date`. `pins` draws a dot under the day. `today` defaults to the live current local day and draws a ring. `animation` smooths the centering on press, Arrow keys and external `date` changes (default 360ms `ease-in-out`; `false` jumps; `{ duration, easing }` configures it; retargeting preserves current speed; reduced motion jumps; a glide suspends native snap and restores it on finish or cancel). Today and a pin may share a day. It belongs in Forms because the committed result is a chosen date for the screen. Export name locked 2026-12-20: `CalendarStrip`.

### Month calendar — Forms

The month-grid single-date selector beside `CalendarStrip`: one displayed month with as many week rows as the month spans, one selected day, and the value contract of the forms group (`value`/`defaultValue`/`onValueChange`, uncontrolled when `value` is omitted). Inclusive `minDate`/`maxDate` and an `isDateDisabled` predicate keep disabled days focusable but unselectable; labels follow `locale`, the first weekday follows the locale with a `weekStartsOn` override, and the keyboard model is the APG date grid, and `today` defaults to the live current local day. Days render as a border-free full-cell hit target around one circular indicator (owner-approved 2026-12-28 visual polish). Pins (`pins`/`pinTypes`, CalendarStrip contract) draw a dot inside the indicator under the day number, and typed day coloring (`dayType`/`dayTypes`) tints the day number and indicator with the owner-approved precedence (owner-approved 2026-12-28). Owner approved the spec on 2026-12-27. Export name locked 2026-12-27: `Calendar`.

### Month range calendar — Forms

The same month grid selecting `{ from: Date; to?: Date }`: the first press starts a pending range, the second completes it (reversed presses swap), the next press restarts, and disabled days cannot be endpoints. `today` defaults to the live current local day, as on `Calendar`. Separate named export instead of a `mode` prop, matching the Forms one-value-per-control contract. The completed range paints one continuous secondary band on the cells with rounded week-row caps and circular primary endpoint indicators (owner-approved 2026-12-28). Pins (`pins`/`pinTypes`) and typed day coloring (`dayType`/`dayTypes`) follow the Calendar precedence: primary-filled endpoints ignore day types, middle days keep the band and take only the text color (owner-approved 2026-12-28). Optional highlight colors (`rangeColor` for the filled indicators, `rangeBackground` for the middle band, `rangeForeground` for the selected-range day numbers) restyle the range with caller-provided tokens, defaults unchanged (owner-approved 2026-12-28). Owner approved the spec on 2026-12-27. Export name locked 2026-12-27: `CalendarRange`.

### Date picker — Forms

A field-styled trigger button that presents the single-date month `Calendar` in an overlay: a `Popover` at or above the `md` width and a bottom `Sheet` below it (width is the only adaptive input; no platform detection). `today` defaults to the live current local day and forwards to the overlay calendar. Pressing a day commits and closes; Escape, outside press, backdrop, and the host back button close without committing. Optional decorative `before`/`after` icon slots mirror Input and Select inside a stable `date-picker-field` wrapper (owner-approved 2026-12-28). Pins and typed day coloring (`pins`/`pinTypes`/`dayType`/`dayTypes`) pass through to the overlay `Calendar` (owner-approved 2026-12-28). Owner approved the spec on 2026-12-27. Export name locked 2026-12-27: `DatePicker`.

### Date input — Forms

A native text input with a locale-derived masked date entry: the segment order and separator come from `Intl.DateTimeFormat.formatToParts` for the locale (digits only), so typing follows the local format without a picker. The value contract is `Date | null` (`value`/`defaultValue`/`onValueChange`); partial text does not commit, an empty field commits `null`, and a complete but invalid or out-of-bounds date marks the field invalid without committing. Inclusive `minDate`/`maxDate` and an `isDateDisabled` predicate match `Calendar`. An optional `picker` adds a trailing calendar icon button that opens the same width-based overlay as `DatePicker` (`Popover` at/above `md`, bottom `Sheet` below) with bounds, pins, day types, locale and today (defaulting to the live current local day) forwarded to the inner `Calendar`; choosing a day commits and closes, dismissal does not commit, and focus returns to the picker button. It belongs in Forms because the committed result is a chosen date value. Owner locked the name on 2026-12-28: `DateInput`.

### Time input — Forms

A native text input masking a 24-hour `HH:mm` time: digits only with an auto-inserted colon, hours `00-23` and minutes `00-59`, rejecting anything else without committing. The value contract is `'HH:mm' | null` (`value`/`defaultValue`/`onValueChange`); partial text does not commit, empty commits `null`, and a complete invalid time marks the field invalid without committing. An optional `picker` adds a trailing clock icon button that opens the shared public wheel `TimePicker` inside the width-based overlay (`minuteStep`, default 1, sizes the minute column); selecting a value commits immediately while the overlay stays open for the second column, and dismissal keeps committed values. `mask` reorders the entry around the `HH`/`mm` tokens with punctuation/space separators with no ASCII letters or digits. It belongs in Forms because the committed result is a chosen time value. Owner locked the name on 2026-12-28: `TimeInput`.

### Time picker — Forms

An inline two-column wheel picker for a 24-hour time: hours `00-23` and minutes by `minuteStep` (default 1, integer 1-60), three visible rows with the selected value centered on a filled band, hidden scrollbars, scroll-snap alignment, and tap, drag, scroll and wheel selection alongside Arrow/Home/End/PageUp/PageDown/Enter keys with one roving tab stop per column. The value contract is `'HH:mm' | null` (`value`/`defaultValue`/`onValueChange`, uncontrolled when `value` is omitted); `mask` accepts the same `HH`/`mm` token rules as `TimeInput`; options are computed only while mounted and never exceed 84 nodes. `TimeInput`'s picker reuses it inside the shared width-based overlay. It belongs in Forms because the committed result is a chosen time value. Named candidate locked 2026-12-28/29: `TimePicker`.

### Card and Banner — Display, provisional

Provisional home: Display. This lock does not wait on a move. Card design axes are locked below; Card stays provisional Display until the owner gives it another primary purpose. `Banner` stays provisional Display until its spec names its primary purpose, which fixes the home by the locked **Banner** rule below.

### Surface — Display

A shared look block. Variants `surface`, `outlined`, `elevated`, and `subtle` match the Card looks locked below. Default `variant` is `surface`. Surface owns those four looks and `rounded-surface`. It has no padding prop. Card nests Surface and keeps its own padding and slots. Home: Display.

### Divider — Display

A 1px hairline that separates groups. `orientation` is `horizontal` | `vertical`, default `horizontal`. `decorative` defaults to `true` and hides the line from the accessibility tree; `decorative={false}` exposes a semantic separator. Inset, labels, and dashed styles stay out. Home: Display.

### Article roles — existing groups

The app owns the markdown parser. Minis supplies `Prose` for rhythm plus the named components where behavior matters. These roles sit in existing groups. This lock does not add a tenth group and does not open group files.

| Role                    | Group           | Why                                                                                                                                                                                              |
| ----------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Prose`                 | Typography      | Article text rhythm                                                                                                                                                                              |
| Article lists           | Typography      | Read in document order. Must not reuse Collections `List`. Export name locked 2026-12-20: `ProseList`.                                                                                           |
| `Code`                  | Typography      | Article text where behavior matters                                                                                                                                                              |
| `Link`                  | Navigation      | Already named in that group                                                                                                                                                                      |
| `Image`                 | Display         | Media                                                                                                                                                                                            |
| `Table` (GFM / article) | Display, locked | Presentational tabular content. Home locked to Display (2026-12-20); wired interactive features stay structural compatibility, and a first-class grid would be a separate Collections component. |
| `Checkbox` (task lists) | Forms           | Already named in that group                                                                                                                                                                      |

CommonMark headings, paragraphs, strikethrough, and other rhythm that does not need a behavior component stay under `Prose`. This set has no footnotes.

### Table — Display, locked

`Table` is presentational. Article and GFM tables read as Display content. Owner decision 2026-12-20: the `Table` home is locked to **Display**. TanStack Table compatibility stays structural: addressable slots (`data-slot`), passthrough props, and ARIA hooks; features own state and APIs, and interactive UI is composed by the app from catalog components. Compatibility with browse, pick, group, or expand features does not move `Table` to Collections. If a later spec adds first-class grid behavior (own selection semantics, grid roles, a cell keyboard model), that is a separate Collections component — the Fluent `DataGrid`, MUI X Data Grid, and Polaris `IndexTable` precedents — and `Table` stays in Display. This row is not a Table API and not permission to implement.

---

## Locked design decisions

Owner decisions on 2026-12-19, extended on 2026-12-20 and 2026-12-22. This section is a lock, not a build queue, and not permission to implement. It does not add component code, dependencies, or pixel sizes. Radius, size, typography, spacing, and elevation values live in `packages/minis/src/styles/tokens.css`.

### Elevation

Owner decision 2026-12-22 (ADR 0008). Elevation is role-based, with three roles in the theme:

| Role       | Used by                                                                    |
| ---------- | -------------------------------------------------------------------------- |
| `elevated` | Raised cards (`Card variant="elevated"`)                                   |
| `overlay`  | Floating surfaces (`Modal`, `Sheet`, `ActionSheet`, `Popover`, `Snackbar`) |
| `bar`      | Full-width chrome (`FixedBar` filled, `Tabbar`)                            |

Utilities: `shadow-elevated`, `shadow-overlay`, `shadow-bar`. Light and dark defaults differ. Values live in `tokens.css`, not in this catalog. Class names: ADR 0010.

### Spacing

Owner decision 2026-12-22 (ADR 0008, named classes in ADR 0010). Layout spacing uses the six-step scale `--minis-space-1..6` (defaults `0.25rem` through `1.5rem`), consumed with the named kit classes (`gap-space-2`, `p-space-4`). Built-in Tailwind names such as `py-4` stay on the `--spacing` multiplier. The scale is for layout spacing between blocks and inside containers. The control padding and gap tokens (`padding-control-*`, `gap-control-*`) remain the geometry of Button, Input, NativeSelect, Select, MultiSelect, Textarea, Tag, and the adornment helper only, consumed as `px-padding-control-md` and `gap-gap-control-md`.

### Radius

Radius lives in the theme as two roles:

| Role      | Used by                          |
| --------- | -------------------------------- |
| `control` | Buttons, fields, square `Avatar` |
| `surface` | `Card`, `Section`, overlays      |

Circles use `rounded-full` and are not a theme radius. The host theme has no radius tier.

Corner radius must look harmonious and uniform across sizes for every rounded component, Avatars included. That is one shared radius rule, not a special Avatar policy. Utilities: `rounded-control`, `rounded-surface`. Values live in `tokens.css`, not in this catalog. This catalog does not invent pixel sizes.

### Avatar

`Avatar` remains exactly two shapes: circle, and rounded square. Circle Avatars stay circular (`rounded-full`). Square Avatars use the same radius rule as the other components.

### Size scale

Shared step names are `sm`, `md`, `lg`. Default is `md`. Values differ by family: `control`, `avatar`, `icon`. Sizes live in the theme. Utilities: `h-control-*`, `size-avatar-*`, `size-icon-*` (steps `sm`, `md`, `lg`). See [sizing](../sizing.md) for the defaults in `tokens.css` and how each component uses them.

Sized: `Button`, `IconButton`, `Avatar`, `AvatarStack`, `Badge`, `Tag`, `Spinner`, `Input`, `NativeSelect`, `Select`, `MultiSelect`, `Checkbox`, `Radio`, `Switch`, `Slider`, `PinInput`.

Not sized:

- Navigation: `Tabs`, `Tabbar`, `SegmentedControl`, `Breadcrumbs`, `Pagination`, `Link`
- Containers: `Card`, `Section`, `List`, Timeline, overlays
- Layout
- Typography (own hierarchy; type tokens in `tokens.css`)
- `Image` (caller sets dimensions)
- `Field` wrapper
- `Textarea` (content height)

### Image

`shape`: `rectangular` | `rounded` | `square` | `circular`. `fit`: `cover` | `contain`. `square` is a square with theme rounding. `Image` has no size scale. The default `fit` value stays unlocked.

### Card

`Card` stays provisional Display.

- `variant`: `surface` | `outlined` | `elevated` | `subtle`
- `padding`: `none` | `sm` | `md` | `lg`
- Theme radius
- Slots: `header`, `body`, `footer`, `media`

No status colors, no clickable boolean, no per-OS skin. Variant semantics are locked (owner decision 2026-12-22): `surface` is the bordered fill, `outlined` is a border **without fill** (`bg-transparent`), `elevated` is a borderless fill with the `elevated` shadow, and `subtle` is a secondary fill without a border. `Button variant="outline"` follows the same rule: a transparent fill with the border. Shadows come from the elevation tokens above.

### Banner

`Banner`'s home follows its primary purpose (owner decision, 2026-12-20):

- A status or promo message sits in **Feedback**. Ant Design lists `Alert` under Feedback ([components overview](https://ant.design/components/overview)).
- A content block (image, heading, description) sits in **Display**. Telegram UI `Banner` is such a block, kept under Blocks with `before`, `header`, `subheader`, `description`, `background`, and action children ([source](https://github.com/telegram-mini-apps-dev/TelegramUI/blob/master/src/components/Blocks/Banner/Banner.tsx)).

The `Banner` spec names that purpose before build, and the purpose fixes the home. Until then `Banner` stays provisional Display. This is a placement rule, not a Banner API and not permission to implement.

### Layout principle

Owner decision 2026-12-20. Layout is CSS in the document flow. Minis adds no app shell, screens, panels, or navigation stacks: navigation belongs to the router ([ADR 0004](../decisions/0004-routing-adapter-and-tanstack.md)), and the host shell keeps `Header`, `Back`, and the bottom host buttons ([ADR 0006](../decisions/0006-headless-host-controls.md)). Layout renders an in-app `NavBar` with caller-owned `leading`, `title`, and `actions` slots; host fallback controls stay app-owned through `ControlSlot` without taking ownership of the host shell or adding an app shell. Desktop versus mobile is expressed by width — media or container queries — never by platform detection; there is one UI and one UX. Layout scope stays `Stack`, `FixedBar`, `NavBar`, `Split`, and the safe-area utilities; safe-area spacing stays in styles with no component. `Split` is the desktop layout with menu on the left and content on the right (owner name lock 2026-12-21). Adaptive split navigation stays a separate goal. No `Box`, `Flex`, `Container`, `Spacer`, or `AppShell` equivalents; width-driven components use CSS media/container queries, and any JS breakpoint hook stays the existing internal one decided for adaptive split, not a new Layout API. `FixedBar` default positioning and visuals stay open until its spec.

Evidence: VKUI deprecates its `fixed` `FixedLayout` in favor of a sticky `Box` ([FixedLayout](https://vkui.io/components/fixed-layout/)); MUI's fixed-`AppBar` guidance leads with sticky ([App Bar](https://mui.com/material-ui/react-app-bar/)); HeroUI v3 removed `Navbar` in favor of native HTML plus Tailwind classes ([Navbar migration](https://www.heroui.com/docs/components/navbar)); Telegram UI's Layout group holds only `FixedLayout` and `Tabbar` ([source tree](https://github.com/telegram-mini-apps-dev/TelegramUI/tree/master/src/components/Layout)). Full analytics and open questions: [`layout.md`](./layout.md).

### Forms

Forms are maximally compatible with `react-hook-form`. `@macrox-pro/minis` does not depend on `react-hook-form` (ADR 0009). The contract:

1. The focusable native input owns `id`, `ref`, `name`, `disabled`, the `aria-*` attributes, `onBlur`, and `onFocus`; on composite controls these land on the first cell, first radio, or first thumb.
2. A control is uncontrolled when its value prop is omitted.
3. `register()` drives the plain native inputs: Input, Textarea, NativeSelect, Checkbox, and Radio. The stateful controls keep their visual state in component state, so Switch, Slider (single and range), SegmentedControl, PinInput, CalendarStrip, Calendar, CalendarRange, DatePicker, DateInput, TimeInput, TimePicker, Select, MultiSelect, and ColorPicker are wired through `Controller`. `Select` (value `string | null`) and `MultiSelect` (value `string[]`) submit committed values through hidden inputs without constraint validation; see ADR 0019, ADR 0023, ADR 0024 and [`forms.md`](../forms.md).
4. `Controller` wires `value={field.value}` with the value-first callback (`onValueChange`, `onCheckedChange`), `onBlur={field.onBlur}`, `name`, and `ref`. Place `Field` inside `render` so the label reaches the control.
5. `Field` is kit-owned and RHF-agnostic. The recipes live in [`forms.md`](../forms.md). There is no `form-rhf` package.

`Input`, `Textarea`, `NativeSelect`, `Select`, `MultiSelect`, `Slider`, and `PinInput` use catalog slots `before` and `after` for icons and other adornments, matching `Button` and `Cell`. Omitting those slots keeps the native control as the root for Input and Textarea; `NativeSelect` keeps the native select as the focusable root inside its field wrapper because its chevron lives in the trailing slot. Select and MultiSelect use a field button by default and the actual inline input as the focusable combobox when `editable` is true; refs and native event types follow that branch. `MultiSelect` renders `Tag` chips with remove buttons and supports inline chips by default or a wrapping row below the field with `chipsPlacement="below"`; the non-editable below field shows a count summary that callers can override with `renderSummary`. Editable mode opens `Edit options` for a custom-only list with a `Delete option <label>` button per row. Setting a slot wraps the control and keeps the native `ref` on the focusable element. `Tag` and `Link` also accept `before` and `after`. `Placeholder` accepts a visual through `children`; `Snackbar` accepts `before`. Accordion, Tabs, and SegmentedControl items may set `icon`, matching Tabbar and Timeline. A range `Slider` uses `value` and `defaultValue` as a `[number, number]` pair and reports changes through `onValueChange`. Single-value and range `Slider` share one custom track, thumb, and focus treatment; the native range input stays the keyboard and form control. Storybook icon examples use `@tabler/icons-react` in the Storybook app only.

### Articles

The app owns the markdown parser. Minis supplies `Prose` for rhythm plus components where behavior matters: `Link`, `Image`, `Table`, `Code`, `Checkbox`. Cover CommonMark and GFM (tables, strikethrough, task lists). No footnotes in this set. Do not add a tenth group. Article lists must not reuse the Collections `List` name. Role homes are the article-role table above.

### Table

`Table` is presentational. It must work with TanStack Table feature APIs when the app wires them. That compatibility covers the core row and column model (tables, columns, headers, rows, and cells) and the documented optional features: cell selection, cell spanning, column faceting, column filtering, column grouping, column ordering, column pinning, column resizing, column sizing, column visibility, global filtering, row aggregation, row expanding, row pagination, row pinning, row selection, and row sorting. Features own state and APIs. Client-side row models and filter, sort, or aggregation functions are optional and stay app-owned, including server-side processing. Fuzzy filtering is a filtering recipe. Virtualization is TanStack Virtual, not a Table feature. Source: [TanStack Table Features Guide](https://tanstack.com/table/latest/docs/guide/features).

`TableHead` composes native `th` cells with caller-controlled three-state sorting and responsive column filters. `TableFooter` composes native `tfoot` summary rows. Sorting and filtering state, row models, and callbacks stay in the app; the TanStack Table story demonstrates manual mode. Wrap wide tables in a named, focusable scroll region. The integration dependency stays in Storybook.

`Table` group home is locked to Display (owner decision, 2026-12-20). Compatibility with a wired TanStack Table feature is structural only — addressable slots, passthrough props, ARIA hooks; features own state and APIs. A first-class interactive grid, if ever specced, is a separate Collections component and does not move `Table`.

### Storybook integration

Storybook includes visible integration stories: forms wired to `react-hook-form` (`Forms/Form` ReactHookForm), and a table wired to TanStack Table ([react-hook-form](https://react-hook-form.com), [TanStack Table](https://tanstack.com/table/latest)). Those libraries are Storybook-only development dependencies for the demos; the core `@macrox-pro/minis` package does not depend on them. Each component meta carries `component` and an English component description, and `autodocs` is on globally. The sidebar groups follow the locked catalog order set by `storySorts` in `packages/storybook/.storybook/main.ts`: Foundation, Typography, Actions, Forms, Collections, Display, Feedback, Overlays, Navigation, Layout.

---

## Cross-cutting rules

These are not a tenth UI group.

### Customization

Callers must be able to customize components. A closed visual that the caller cannot change is out.

Use only the styling surface the architecture already defines. This catalog does not add a new composition API.

| Need                                          | Already decided                                                                                                                                                                                                                                                                          |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caller classes                                | `className` merged with `cn` ([ADR 0003](../decisions/0003-cn-and-tailwind-variants-lite.md), `ARCHITECTURE.md` Layer 1). Specs require forwarding `className` through `cn` / `tv`.                                                                                                      |
| Variants and parts                            | `tv` from `packages/minis/src/lib/cn.ts`: `slots`, `compoundSlots`, `variants`, `defineVariants` (`ARCHITECTURE.md` Layer 1 and Layer 4).                                                                                                                                                |
| Addressable structure                         | `data-slot` on each rendered part (`AGENTS.md`, component-authoring rule).                                                                                                                                                                                                               |
| Replace the element when composition needs it | `asChild`, only in the spec that needs the caller to supply the element. `AGENTS.md` and `ARCHITECTURE.md` Layer 4 already require the shadcn/ui v4 component conventions (`data-slot`, direct `ref`, `tv`). This catalog does not define a new prop and does not add a Slot dependency. |

### One UI and one UX

Every platform gets the same components and the same experience. There is no iOS skin, Android skin, or Windows skin.

Shared assumptions only:

- Touch targets — the floor size is chosen in a spec. Sized families use the theme size scale in **Locked design decisions**.
- Safe area — existing `--ub-safe-*` / `pt-safe-*` utilities ([ADR 0006](../decisions/0006-headless-host-controls.md)).
- One density — no compact-versus-regular fork per operating system.

Width may change layout (adaptive split). That is navigation behavior, not a second visual language. Host theme colors still flow through tokens; a host palette is not a per-OS component skin.

### Host shell

`Header`, `BackButton`, `MainButton`, and `SecondaryButton` stay host-owned through `@unibridge/react` ([ADR 0005](../decisions/0005-bridge-capabilities-stay-in-unibridge.md), [ADR 0006](../decisions/0006-headless-host-controls.md)). That ownership is not a per-OS skin of Minis components, and it is not a group in the table above. In-app navigation does not duplicate a header or back control the host already owns. Any in-app fallback presentation of `BackButton` is app-owned through `@unibridge/react` `ControlSlot`, for example composed into `NavBar` `leading` with the existing `IconButton`; `NavBar` has no fallback back state, props, policy export, or unibridge import (ADR 0013 update). `Header`, `MainButton`, and `SecondaryButton` remain host-owned as above.

---

## Exclusions

- **VKUI Epic / View / Panel / Root** (and similar copied native-app shells) are out of Minis grouping and out of recommendations. Typography-only comparison in [`typography.md`](./typography.md) stays allowed.
- **Adaptive split** stays the navigation goal. It is not a Panels group.
- Do not use the word "chrome" in this catalog. Say **host shell**, or name the control (`Header`, `BackButton`, `MainButton`, `SecondaryButton`).

---

## Naming heuristics

Aligned with `AGENTS.md`. Defaults for later specs, not export locks.

| Heuristic                              | Apply                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------- |
| One noun                               | `Title`, `Text`, `Cell` — not `TitleText`, `CellView`                     |
| Domain term, not a literal translation | `CalendarStrip`, not `HorizontalCalendar`; `ProseList`, not `ArticleList` |
| No `Minis` prefix on exports           | Package import is the namespace                                           |
| Props name the slot                    | Not the implementation                                                    |
| Filenames when built                   | kebab-case under `packages/minis/src/components/ui/`                      |
| `data-slot`                            | Required at build time; exact strings decided per approved spec           |

Do not rename a published export. Do not add `Helper`, `Manager`, `Utils`, `Data`, or `Info`.

---

## What group files are

[`typography.md`](./typography.md) is still analytics for text roles. Group membership is locked; those export recommendations are not.

When a group doc cites other libraries:

1. Prefer primary sources with links.
2. Separate verified facts about other libraries from Minis recommendations.
3. For each recommendation, write **Take because…**, **Sources**, and **Reject / defer because…**.
4. Never copy external px/pt tables into Minis tokens from the catalog alone.

---

## How to extend

1. Do not add a tenth UI group unless the owner reopens this lock.
2. A new named candidate is a row in **Named candidates** here, with one primary group and a one-sentence why. It is not a new component and not a new file.
3. Open `docs/components/<group>.md` only when that group is taken into analytics or a spec. Do not scaffold empty group files from this index.
4. A component is implemented only from an approved spec. Then note the export path and update `docs/llms.txt` in that implementation task.
5. Keep this README as the only cross-group overview.
6. Locked design decisions in this README bind later specs. They are not a build queue and not permission to implement. Token values stay out of this catalog until an approved spec.
7. Delivery is catalog-first refinement: land the named catalog first, then raise detail across every component together. Each pass covers the whole catalog. A component is still implemented only from an approved spec. Do not invent APIs, tokens, or names. External research sources are indexed in [`docs/references.md`](../references.md).

---

## 40% behavior pass industry sources (2026-12-20)

Owner rejected the merged stub pass. This pass keeps locked names and adds usable behavior from:

- Accordion, Tabs, SegmentedControl, Pagination, Breadcrumbs: WAI-ARIA APG patterns; shadcn Accordion / Tabs; MUI Pagination and Breadcrumbs.
- Modal, Sheet, ActionSheet: dialog pattern with portal, Escape, and backdrop (shadcn Dialog / Sheet; Telegram UI Modal).
- Popover, Tooltip: Floating UI `useFloating`, already a runtime dependency.
- Snackbar: MUI Snackbar `open` and auto-hide duration.
- Field and Label: explicit orientation and association. See [design evidence](../component-review.md).
- Cell, Section, List: Telegram UI Cell / Section row press and titled groups.
- Avatar: image with fallback (Telegram UI Avatar, shadcn Avatar).
- AspectRatio: `ratio` box (shadcn AspectRatio).
- Spinner and CircularProgress indicate activity or completion; Skeleton marks pending content; Placeholder presents an empty state.
- Banner `onClose`: dismissible message (Ant Design Alert).
- CalendarStrip arrow keys: common date-strip keyboard movement.

## 40% pass industry sources (2026-12-20)

Owner decision 2026-12-20 authorized building the held rows in the same pass and asked that APIs follow industry practice. Locked names and catalog homes stay as recorded above. Sources used:

- `CalendarStrip`: catalog horizontal-calendar lock; weekday + day-of-month cells follow common week-strip practice (shadcn calendar week layouts, `react-horizontal-dates`).
- `ProseList`: native `ul` / `ol`; shadcn Typeset / article list rhythm. Does not reuse Collections `List`.
- `Timeline`: Ant Design `Timeline` and Telegram UI `Timeline` as a vertical ordered list. Export name `Timeline` is the domain term; `VerticalTimeline` was not used.
- `Card`: locked variants, padding, and slots; surface recipes from shadcn `Card` and Telegram UI `Card`. `elevated` has no shadow token, so it uses the outlined border.
- `Banner`: Telegram UI `Banner` slots `before`, `header`, `subheader`, `description`, `background`, and action children; Ant Design `Alert` for the promo purpose. `variant` `promo` \| `content` follows the locked Banner home rule.
- `Table`: presentational native table following shadcn `Table`; TanStack Table stays a Storybook/dev wiring, not a core dependency.
- `Stack`: MUI `Stack` `direction`, spacing, and `alignItems`.
- `FixedBar`: Telegram UI `FixedLayout` `vertical` top/bottom; VKUI `FixedLayout` `filled`; sticky default from VKUI deprecation guidance and MUI App Bar sticky guidance.
- Raised existing rows: native form controls, shadcn surface recipes for overlays, Telegram UI / VKUI list `Cell` rows.

## Related docs

- `AGENTS.md` — hard rules, catalog-first refinement, and `yarn verify`
- `ARCHITECTURE.md` — `cn`, `tv`, slots, `data-slot`, layer DAG
- `docs/plans/ROADMAP.md` — goals
- `PROGRESS.md` — in-flight work
- `docs/plans/component-spec-template.md` — mandatory spec before building a UI component
- [`docs/references.md`](../references.md) — project-wide external design-system and accessibility references (Gravity UI, Telegram UI/Mini Apps, VKUI, shadcn, MUI, Ant Design, Radix, React Aria, DayPicker, APG and others)
- `docs/llms.txt` — machine-readable export / docs index
- `docs/decisions/0003-cn-and-tailwind-variants-lite.md` — class merging and variants
- `docs/decisions/0004-routing-adapter-and-tanstack.md` — router-agnostic navigation, adaptive split's layer
- `docs/decisions/0005-bridge-capabilities-stay-in-unibridge.md` — host capabilities stay in Unibridge
- `docs/decisions/0006-headless-host-controls.md` — host controls and safe area
