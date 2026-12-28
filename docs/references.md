# External UI references

Project-wide index of external design systems, component libraries, accessibility patterns
and tooling used as research sources for Minis. These are references, not runtime
dependencies, and nothing here overrides the locked catalog in
[`docs/components/README.md`](./components/README.md), the decisions in
[`docs/decisions/`](./decisions/), or [`docs/component-review.md`](./component-review.md).

When researching a component, feature or token:

1. Prefer primary sources: official component docs, source, design guidance and
   accessibility patterns with links and access dates.
2. Verify package APIs against official docs for the matching version or the installed
   `node_modules` types; never guess versions or props.
3. Record what was taken, rejected or deferred for a component in
   [`docs/component-review.md`](./component-review.md) or the relevant group analytics.
4. Do not copy external pixel tables, colors or token scales into Minis tokens; token
   values live only in `packages/minis/src/styles/tokens.css` through approved specs.
5. Reuse patterns rather than adding dependencies: a new runtime dependency still needs
   an ADR and owner approval.

## Design systems and component libraries

### Gravity UI

- Site: [gravity-ui.com](https://gravity-ui.com/)
- Ecosystem catalog for agents: [gravity-ui.com/llms.txt](https://gravity-ui.com/llms.txt)
- UIKit components: [components/uikit](https://gravity-ui.com/components/uikit) ·
  package docs: [llms/uikit/llms.txt](https://gravity-ui.com/llms/uikit/llms.txt)
- Date components:
  [libraries/date-components](https://gravity-ui.com/libraries/date-components) ·
  package docs:
  [llms/date-components/llms.txt](https://gravity-ui.com/llms/date-components/llms.txt)
  · [Calendar](https://gravity-ui.com/components/date-components/calendar) ·
  [Range Calendar](https://gravity-ui.com/components/date-components/range-calendar) ·
  [Date Picker](https://gravity-ui.com/components/date-components/date-picker)
- Icons: [gravity-ui.com/icons](https://gravity-ui.com/icons) · Themes:
  [gravity-ui.com/themes](https://gravity-ui.com/themes) · Design:
  [gravity-ui.com/design](https://gravity-ui.com/design)
- GitHub: [github.com/gravity-ui](https://github.com/gravity-ui) ·
  [uikit](https://github.com/gravity-ui/uikit) ·
  [date-components](https://github.com/gravity-ui/date-components)

**What to consult:** Gravity UI is an open-source design system and React library
ecosystem with agent-ready `llms.txt` documentation. The landing page presents it as
`AIReady`, `A11YReady`, `TouchReady`, `i18nReady` and `RTLReady`. Use it as a broad
reference across the catalog:

- **Theming and tokens:** `Provider` plus `styles/styles.css` and fonts; `light`, `dark`,
  `light-hc`, `dark-hc`, `system` themes; `--g-spacing-*` spacing scale and shared color
  and typography tokens.
- **Layout and typography:** responsive `Container`/`Row`/`Col`/`Grid` and `Flex`/`Box`
  primitives; `Text` component with fixed variants instead of raw heading tags or inline
  font sizes.
- **Controls and forms:** `Button`, `TextInput`, `TextArea`, `Select`, `PinInput`,
  `Slider`, `Switch`, `NumberInput`, `Label`, `Checkbox`, `Radio`/`RadioGroup`,
  `SegmentedRadioGroup`.
- **Overlays and feedback:** `Modal`, `Dialog`, `Popover`, `Popup` (Floating UI based),
  `Sheet`, `Tooltip`, `Toaster`, `Alert`, `Loader`, `Spin`, `Progress`, `Skeleton`,
  `PlaceholderContainer`.
- **Lists and navigation:** `List`, `ListItemView`, `Breadcrumbs`, `Tabs`, `Pagination`,
  `Stepper`, `Menu`, `Disclosure`, `Accordion`.
- **Hooks:** `useControlledState`, `useFocusWithin`, `useForkRef`, `useOutsideClick`,
  `usePortalContainer`, `useListNavigation`, `useResizeObserver`, `useViewportSize` and
  others are useful patterns for control state, focus and portals.
- **Date components:** `DateField`, `DatePicker`, `Calendar`, `CalendarView`,
  `RangeDateField`, `RangeDatePicker`, `RangeCalendar` and `Relative*` variants. Good
  patterns to inspect: `minValue`/`maxValue`, `isDateUnavailable`, `focusedValue`,
  `size` steps (`Calendar` `m | l | xl`, `DatePicker` `s | m | l | xl`), `DatePicker`
  `view` (`normal | clear`), `pin` corner shapes, `hasClear`, `validationState`,
  calendar modes (`days | months | quarters | years`), and the SCSS layout variables in
  `CalendarView/Calendar.scss` (calendar padding `8px`, day size `28px` default with
  `l` 36px and `xl` 42px, days gap `2px`, focus-visible ring and reduced-motion rules).
  Gravity UI range selection highlights per-day cells (`selection-start` /
  `selection-end` brand fills and `base-selection` in-range fills) with gaps between
  cells; Minis paints a continuous cell-layer band because its handoff requires a
  connected range band and a full-cell hit target.

**Differences to keep in mind:**

- Gravity UI date values are `DateTime` objects from `@gravity-ui/date-utils`, not native
  `Date`; Minis keeps local-day `Date` values (ADR 0009 and ADR 0011).
- Locales are loaded explicitly via `settings.loadLocale(...)` and component strings use
  `addLanguageKeysets`; Minis uses `Intl` and a `locale`/`weekStartsOn` prop contract.
- Multi-view calendar modes, relative dates and time zones are outside the current Minis
  calendar scope; treat them as future reference, not missing requirements.
- Gravity UI's SCSS/theming architecture and extra peer packages are not copied; Minis
  keeps Tailwind v4 tokens, `tv` recipes and its existing dependencies.

### Other design systems

- **Telegram UI / Telegram Mini Apps** —
  [TelegramUI](https://github.com/telegram-mini-apps-dev/TelegramUI),
  [Telegram Web Apps](https://core.telegram.org/bots/webapps): host constraints,
  safe areas, theming, back button and Mini App interaction patterns; Telegram UI
  `Cell`, `List`, `Section`, `Banner`, `Modal`, `FixedLayout`, `Tabbar` patterns.
- **VKUI** — [vkui.io](https://vkui.io/): mobile-first components,
  [Calendar](https://vkui.io/components/calendar/) and
  [CalendarRange](https://vkui.io/components/calendar-range/) controlled/uncontrolled
  values, bounds and locale; compare desktop caveats (VKUI marks CalendarRange as
  desktop/tablet-oriented).
- **shadcn/ui** — [ui.shadcn.com](https://ui.shadcn.com/): composition and `data-slot`
  conventions, [Field](https://ui.shadcn.com/docs/components/radix/field),
  [Calendar](https://ui.shadcn.com/docs/components/base/calendar), Table, Card and
  surface recipes.
- **MUI / MUI X** — [mui.com/material-ui](https://mui.com/material-ui/) and
  [mui.com/x/react-date-pickers](https://mui.com/x/react-date-pickers/): component API
  consistency, [Date Picker](https://mui.com/x/react-date-pickers/date-picker/) and
  range components, [custom day slots](https://mui.com/x/react-date-pickers/custom-components/),
  Timeline, Snackbar and Stack. MUI X's responsive picker chooses a variant with a
  pointer media query; Minis chooses by width only in ADR 0011.
- **Ant Design** — [ant.design/components/overview](https://ant.design/components/overview):
  component taxonomy, [DatePicker](https://ant.design/components/date-picker/) range
  cell background/border tokens, Timeline and Alert/Banner patterns,
  [use-custom-date-library](https://ant.design/docs/react/use-custom-date-library/)
  (dayjs default, custom adapters) and the
  [TimePicker](https://ant.design/components/time-picker/) `format`/`minuteStep`/
  `changeOnScroll`/`needConfirm` wheel API (ADR 0014 research).
- **Mantine** — [mantine.dev](https://mantine.dev/): [Paper](https://mantine.dev/core/paper/),
  [Progress](https://mantine.dev/core/progress/) and polymorphic primitives;
  [dates setup](https://mantine.dev/dates/getting-started/) (dayjs peer, string values)
  and the [TimePicker](https://mantine.dev/dates/time-picker/) 12/24h contract
  (ADR 0014 research).
- **Radix / Radix Themes** — [radix-ui.com/primitives](https://www.radix-ui.com/primitives),
  [radix-ui.com/themes](https://www.radix-ui.com/themes): accessibility and composition
  guidance, [Dialog](https://www.radix-ui.com/primitives/docs/components/dialog),
  [Tabs](https://www.radix-ui.com/primitives/docs/components/tabs),
  [Progress](https://www.radix-ui.com/primitives/docs/components/progress),
  [themes Box](https://www.radix-ui.com/themes/docs/components/box).
- **React Aria** — [react-aria.adobe.com](https://react-aria.adobe.com/):
  [TextField](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria-components/src/TextField.tsx)
  context wiring, [RangeCalendar](https://react-aria.adobe.com/RangeCalendar)
  calendar-cell composition, the [TimeField](https://react-aria.adobe.com/TimeField)
  keyboard-editable segment reference and
  [@internationalized/date](https://react-spectrum.adobe.com/internationalized/date/)
  value modeling (ADR 0014 research).
- **DayPicker** — [daypicker.dev](https://daypicker.dev/):
  [selection modes](https://daypicker.dev/selections/selection-modes),
  [localization](https://daypicker.dev/docs/localization/),
  [custom modifiers](https://daypicker.dev/guides/custom-modifiers),
  [v9 anatomy](https://daypicker.dev/v9/docs/anatomy) and
  [styling](https://daypicker.dev/docs/styling) range modifiers.
- **Date-library landscape** — MUI X
  [base concepts](https://mui.com/x/react-date-pickers/base-concepts/) (published
  gzipped sizes: Day.js 7.52 kB, date-fns 11.07 kB, Luxon 23.57 kB, Moment
  21.45 kB) and [adapters and locale](https://mui.com/x/react-date-pickers/adapters-locale/);
  [Day.js](https://day.js.org/en/), [date-fns](https://github.com/date-fns/date-fns),
  [Luxon](https://moment.github.io/luxon/api-docs/),
  [Moment status](https://momentjs.org/status/) (maintenance mode);
  [Vuetify dates](https://vuetifyjs.com/features/dates/) (native-Date default
  adapter); [Gravity UI date-components](https://gravity-ui.com/libraries/date-components)
  (`@gravity-ui/date-utils` peer). Basis of the keep-native-decision in ADR 0014.
- **Platform references** — MDN
  [Intl guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization)
  and [DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
  (`formatToParts` locale masks), the
  [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)
  and [MDN visibility notes](https://developer.mozilla.org/en-US/blog/using-the-page-visibility-api/)
  (live-today refresh),
  [scroll-snap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-snap-type)
  and
  [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion)
  (wheel columns and instant fallbacks), and the Apple HIG
  [pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)
  (inline picker placement, coarse minute intervals).

- **Vuetify** — [Date range pickers](https://next.vuetifyjs.com/en/components/date-range-pickers/):
  contiguous selection reference.
- **HeroUI** — [heroui.com](https://www.heroui.com/): removal of `Navbar` in favor of
  native HTML + Tailwind composition (cited for the Layout principle).

## Accessibility and platform guidance

- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/):
  [date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/),
  [grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/), tabs, dialog and keyboard
  interaction models.
- [Radix accessibility guidance](https://www.radix-ui.com/primitives/docs/overview/accessibility).
- [Telegram Web Apps](https://core.telegram.org/bots/webapps): Mini App host APIs,
  viewport/safe-area, theme params, back button and haptics.
- [Apple HIG pickers](https://developer.apple.com/design/human-interface-guidelines/pickers) and
  [UIDatePicker](https://developer.apple.com/documentation/uikit/uidatepicker): compact,
  inline and wheel picker patterns, locale and min/max.
- [Android MaterialDatePicker](https://developer.android.com/reference/com/google/android/material/datepicker/MaterialDatePicker):
  dialog calendar, single/range builders, dismissal and bounds.
- [MDN `Intl.Locale`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale):
  locale week info used by calendar week start.

## Tooling and integrations

- [Storybook Source block](https://storybook.js.org/docs/api/doc-blocks/doc-block-source):
  copyable story code; the local generator lives in `packages/storybook/src/story-source.ts`.
- [TanStack Table features](https://tanstack.com/table/latest/docs/guide/features):
  Table compatibility matrix (features stay app-owned).
- [react-hook-form](https://react-hook-form.com): Storybook Forms integration and the
  Controller contract in ADR 0009.
- [Floating UI](https://floating-ui.com): Popover, Tooltip, Popup and overlay positioning
  foundation used through the kit primitives.
