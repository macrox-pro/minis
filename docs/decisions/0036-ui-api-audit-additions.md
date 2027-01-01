# ADR 0036: UI API audit additions

Status: accepted (2027-01-02)

## Context

The UI API audit found accessibility names that could not be overridden per control, referenced helper types missing from the package barrels, and several behavior and documentation gaps. The fixes must remain additive where practical, avoid a runtime localization system, and preserve the locked interaction decisions in the audit report.

## Decision

### Component-owned labels

Keep English defaults in one private `src/lib/labels.ts` module. Each distinct default string has one entry; shared strings such as `Close` and `Done` are reused. Pure formatters build values that include a caller label, count, or query. A test asserts the defaults have unique values and checks the formatters.

Components accept optional per-instance strings or getters on their existing props. A missing override uses the corresponding shared default with a per-key fallback. The defaults module, its object and helper types are not public API. `MinisProvider` gains no labels or locale props, and the library adds no locale state, translation engine, built-in translations or runtime dependency.

The shipped overrides are:

| Component                                              | Public override                                                                                                                                                                                                | Default behavior                                                                                                                                                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Banner`, `Snackbar`                                   | `closeLabel`                                                                                                                                                                                                   | Names the close action `Close`.                                                                                                                                                                   |
| `Pagination`                                           | `previousLabel`, `nextLabel`                                                                                                                                                                                   | Names the page controls `Previous` and `Next`; the existing navigation name stays `Pagination`.                                                                                                   |
| `Calendar`, `CalendarRange`, `DatePicker`, `DateInput` | `previousMonthLabel`, `nextMonthLabel`                                                                                                                                                                         | Name the calendar month controls `Previous month` and `Next month`.                                                                                                                               |
| `DatePicker`                                           | `dialogTitle`                                                                                                                                                                                                  | Visible narrow Sheet title and accessible overlay dialog name, `Choose date`; `placeholder` remains `Select date`.                                                                                |
| `DateInput`                                            | `openLabel`, `dialogTitle`                                                                                                                                                                                     | Calendar trigger name `Open calendar` and overlay title/name `Choose date`.                                                                                                                       |
| `TimeInput`                                            | `openLabel`, `dialogTitle`, `doneLabel`, `hoursLabel`, `minutesLabel`                                                                                                                                          | `Open time picker`, `Choose time`, `Done`, `Hours`, and `Minutes`. The Done button closes the picker without committing an extra value; wheel changes still commit immediately and leave it open. |
| `TimePicker`                                           | `hoursLabel`, `minutesLabel`                                                                                                                                                                                   | Name the two listboxes `Hours` and `Minutes`.                                                                                                                                                     |
| `TableHead`                                            | `labels.getFilterLabel(label)`, `labels.clear`, `labels.done`, `labels.filterActive`                                                                                                                           | The filter name is formatted once and reused by the trigger, heading, and overlay; default actions/status are `Clear`, `Done`, and `Filter active`.                                               |
| `Select`                                               | `labels.dialogTitle`, `labels.listbox`, `labels.search`, `labels.searchPlaceholder`, `labels.manageTitle`, `labels.done`, `labels.editOptions`, `labels.getCreateLabel(query)`, `labels.getDeleteLabel(label)` | Names the popup surfaces and their search, management, create and delete actions.                                                                                                                 |
| `MultiSelect`                                          | All `Select` label keys plus `labels.clearSelection` and `labels.getRemoveLabel(label)`                                                                                                                        | Adds clear-selection and chip-removal labels; removing a chip remains distinct from deleting a custom option.                                                                                     |
| `ColorPicker`                                          | `dialogTitle`, plus `labels.pickColor`, `labels.red`, `labels.green`, `labels.blue`, `labels.hex`, `labels.hexDescription`, `labels.hexError`, `labels.done`                                                   | Names the overlay and its native color control, sliders, hex field, validation text and Done action. `dialogTitle` is the existing public dialog-label name migration.                            |
| `PinInput`                                             | `getDigitLabel(index, count)`                                                                                                                                                                                  | Names each cell as `Digit {index + 1} of {count}`; the index is zero-based.                                                                                                                       |

Different strings remain separate when they name different surfaces or actions: for example the Select search input name and placeholder, the dialog title and listbox name, and removing a selected chip versus deleting an option. There are no aliases for the same default. Existing native `aria-label` props remain available for `Tabs`, `Tabbar` and `Breadcrumbs`.

### Public helper types and recipe

Export the following referenced types from both `src/components/ui/index.ts` and the root `src/index.ts`: `AccordionItem`, `AccordionSingleProps`, `AccordionMultipleProps`, `TabsItem`, `TabbarItem`, `SegmentedControlItem`, `TimelineItem`, `StepsItem`, `BreadcrumbsItem`, `BreadcrumbsDivider`, `SliderRangeValue`, `ButtonGradient`, `ButtonGradientHover`, `ButtonHoverMode`, `ButtonEffect`, `ButtonEffectKind`, `ButtonEffectTrigger`, `SortDirection`, `Pin`, and `DayTypeStyle`. The flat `Pin` name represents a calendar date marker. Export the referenced `breadcrumbsSeparatorVariants` recipe. Keep `OptionPopupLabels` and Slider implementation-only range highlight helpers private.

`Accordion` uses a strict discriminated API: omitted or `type="single"` props use string values and callbacks; `type="multiple"` uses string arrays and callbacks. No broad union fallback is retained. Existing incompatible consumers must update to the matching discriminator and value shape.

### Other audited behavior

- Range `Slider` accepts `getAriaLabel(index)` where `0` names the lower thumb and `1` names the upper thumb. This full name takes precedence on each thumb and suppresses a competing `aria-labelledby`. Without it, explicit or `Field` labelling is propagated with unique per-thumb Minimum/Maximum suffixes. The scalar slider contract is unchanged.
- `Tabbar` renders a badge independently from an icon: icon-only labels keep the icon as badge anchor, hidden labels keep the required label anchor, and visible label-only items use the label wrapper. A badge value of zero remains visible.
- `MultiSelect.className` applies to the root field only.
- `IconButton` accepts `Component` and `href`; `Component` wins, otherwise a defined `href` renders an anchor and the default is a native button. Enabled roots use `cursor-pointer`; disabled links suppress activation. It remains the caller's responsibility to provide an accessible name.
- `TreeView` and `useOptionPopup` share the existing 500 ms typeahead reset constant from `src/lib/typeahead.ts` while retaining their respective buffer reset behavior.
- Shrinking `PinInput.length` clamps the stored value and emits one `onValueChange` with the truncated string.

## Locked decisions preserved

This ADR does not change the locked Select/MultiSelect closed `aria-controls` behavior, `CalendarStrip` `date`/`onChange` contract, `dismissible={false}` blocking behavior, LTR-only Switch geometry, or Progress's 100 visual steps.

## Consequences

The additions are available from the two supported UI entry points and require no new runtime dependency. Callers that need another language provide strings on each component. `ColorPicker.dialogLabel` migrates to `dialogTitle`; `Accordion` callers must use the matching discriminated value shape. No existing published export is renamed.

## Verification

Colocated tests cover the changed label fallbacks, accessible-name precedence, behavior and type contracts. The package barrel test imports every listed helper type through both entry points and checks the recipe identity. The final implementation gate is `yarn format` followed by `yarn verify`.
