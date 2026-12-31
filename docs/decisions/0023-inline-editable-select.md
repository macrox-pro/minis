# ADR 0023: Inline editable Select and MultiSelect

Status: accepted (2026-12-30)

Supersedes the editable creation, removal, ref and overlay parts of [ADR 0019](0019-select-multiselect-split.md). The non-editable controls and `NativeSelect` contract remain unchanged.

## Context

The approved `editable` behavior needs to support adding options, deleting user-added options, and keeping form focus and accessible naming on the visible field. A popup-only search field moved the form ref away from the field. Putting a delete button inside a `role="option"` row would create an interactive descendant with conflicting listbox semantics. An active-option Delete action also appeared in the field while chips already had their own remove buttons, so option management needs a separate mode.

MultiSelect also needs a layout for long selections that keeps the typing field compact while preserving inline chips as the default.

## Decision

### Inline input and types

- With `editable` omitted or `false`, `Select` and `MultiSelect` keep their button trigger, button props, button event targets and `HTMLButtonElement` ref.
- With `editable={true}`, the field contains a text `Input` that is the actual `role="combobox"` control. It owns `id`, `ref`, `aria-*`, `disabled`, focus and input events; public refs and event types narrow to `HTMLInputElement`. `Controller` continues to work, and editable mode is not compatible with `register()`.
- The inline input uses `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` to the popup listbox id, and `aria-activedescendant` for the active enabled option or Create row while the listbox is open. MultiSelect's listbox has `aria-multiselectable="true"`.
- Editable Select does not accept `renderValue`; its closed display uses the selected option label, raw-value fallback or placeholder. MultiSelect keeps `renderValue` for chips.

### Create action and custom options

- `SelectOption` adds `custom?: boolean`. The flag identifies an option that the user can remove from Manage options. Caller-supplied options with `custom: true` are manageable; ordinary predefined options are not.
- Editable controls accept `createOption?: (input: string) => Omit<SelectOption, 'disabled'>`. Without a factory, the component creates `{ value: trimmed, label: trimmed, custom: true }`. A factory result may include `icon`, `description` and `custom`, but the stored result is forced to `custom: true`.
- The query is trimmed at the outer edges only. A non-empty unique query adds a `role="option"` row named `Create <trimmed query>` after filtered options. It bypasses `filterOption`; Enter while active or clicking the row are the only Create activations.
- The factory receives the trimmed query only on explicit activation. An empty `value` or `label`, or any `disabled` property, throws before option/value callbacks. Factory exceptions propagate.
- An exact value or case-insensitive trimmed-label collision across the complete options source suppresses Create and keeps the matched option visible, including when a caller filter would hide it. An enabled collision is selected or toggled using regular option behavior; a disabled collision is a no-op. Collisions never call `onOptionsChange`.
- Typing, paste, blur, outside press, Escape and Tab never create an option. An Enter with no enabled active option never submits the surrounding form.

### Manage options and lifecycle

- The normal editable popup contains plain listbox options and the optional Create row. It has no active-option Remove action or other interactive descendants inside `role="option"`.
- When at least one custom option exists, a text button named `Edit options` appears outside the listbox. It switches popup content to a separate custom-options manager with a visible heading, `role="list"`/`role="listitem"` rows containing only `custom: true` options, and a `Done` button. Each row has one real button named `Delete option <label>` containing a private `CloseIcon` with `aria-hidden="true"`. Predefined options do not appear in this list.
- Deleting a custom option removes it from the option source and, if selected, clears it from the field value: Select emits `null`; MultiSelect emits the remaining values in order. A custom option marked disabled cannot be deleted. MultiSelect chips keep their separate remove buttons; clearable and Backspace also preserve disabled selected values.
- After deletion, focus moves to the next enabled Delete button or Done. Removing the last custom option returns to the normal listbox and input. Done returns to the listbox and input. Escape closes the popup and returns focus to the input. Input Tab reaches `Edit options` when it is present; Shift+Tab from that action or the first Delete button returns to the normal listbox and input. Forward Tab from `Edit options` or `Done` focuses the last enabled real control in the field composite, closes and inerts the exiting popup, then leaves the same Tab default to the browser. Native focus order and end-of-page behavior apply without a custom wrap. Composite blur fires once after focus leaves the field, action and any below-chip row.
- With `onOptionsChange`, each create or deletion calls back once with the next options array and does not change the local option view optimistically. The parent owns the controlled array. Without it, local additions and external removals overlay options across prop identity changes until remount. Deleting a local addition removes its local entry and adds no tombstone; deleting an external option keeps its value hidden. Recreating a locally removed external value replaces any same-value local entry and appears over the hidden external value. A new external option wins over a same-value local addition unless that external value was locally removed.

### Draft, keyboard and popup

- Closed Select shows the selected label/raw fallback/placeholder. Opening an uncontrolled Select seeds the input draft from the selected label and selects that text; editing does not change the committed value. Escape, blur, outside press and Tab restore the committed display. Controlled `searchValue` controls draft only; the caller owns updates.
- MultiSelect keeps committed chips beside the inline query input. Its placeholder appears when no chips and no query exist. Create adds once, clears the draft and keeps the popup open; a regular row toggles and keeps it open. Enter selects the active enabled row or activates Create; arrow keys move the active option; Home, End and horizontal arrows retain native caret behavior. At an empty query and input start, Backspace removes the last enabled chip; with text, it edits the input.
- Editable mode uses the shared non-modal Floating UI anchored popup at every viewport width. The popup wrapper is presentation only; the actual `role="listbox"` element is the `aria-controls` target. The input keeps focus on open; options preserve it on pointer down. Editable mode has no Sheet, dialog role, focus-on-open, second search input or active-option Remove action.
- Non-editable mode keeps the responsive Popover/Sheet behavior from ADR 0019. Both paths retain outside press, Escape and host Back ownership from the shared overlay system.

### MultiSelect chip placement

- `chipsPlacement?: 'inline' | 'below'` is available on MultiSelect and defaults to `inline` for both editable and non-editable modes. It does not apply to Select.
- Inline keeps chips in the field as before. Below keeps the field on the control's minimum-height floor and renders selected chips in selection order in a wrapping row directly underneath. The row uses logical padding/alignment, has no gap when empty, and stays inside the same focus/blur composite. Clear remains in the field; native Tab proceeds through the field, clear, then enabled chip remove buttons. The popup stays anchored to the field.
- In editable below mode, the field contains a full-width input with the current draft or placeholder; chips do not share that row. The placeholder stays visible for an empty query even when chips are selected.
- In non-editable below mode, the button shows the placeholder when empty and a one-line selected-count summary otherwise. `renderSummary?: (count: number) => ReactNode` is available on the non-editable MultiSelect branch and defaults to `${count} selected` through `renderSummary?.(count) ?? default`. The caller owns translation and pluralization.

### Rationale and alternatives

The T3 benchmark found inline chips to be the common pattern across MUI, Ant Design, Mantine, Ark UI and Vuetify: it is compact and familiar for a few values, but a long chip list can grow the input and leave less room to type. React Spectrum's S2 ComboBox is single-select and pairs with a separate TagGroup, which supports a reasoned below-field composition for multi-selection but is not a direct MultiSelect reference. The benchmark had no screenshots, so the API is limited to a simple layout switch rather than a visual imitation.

The owner selected both placements with inline as the stable default. Inline-only was rejected because long selections can dominate the field. Below-only was rejected because it adds vertical space for short selections and changes the established default. An overflow or `+N` summary was rejected because it hides the individually removable chips. A below-only editable mode was rejected because applying the same placement to both editable branches keeps the layout predictable.

### Forms and migration

`Select` and `MultiSelect` remain Controller controls. Existing non-editable code keeps the button ref and event target. When enabling `editable`, update refs and event handlers to use the input element; `field.ref` remains valid with `Controller`. Hidden form inputs submit committed values only, never the query draft. Editable Select no longer accepts a custom `renderValue` trigger renderer. MultiSelect chip rendering remains available in either placement.

## Consequences

- The visible input owns the field label and form focus while the listbox remains a single accessible popup.
- Creation is explicit, and custom option deletion lives in a separate manager with real row buttons instead of adding controls to listbox options.
- MultiSelect keeps inline chips familiar by default and lets callers move them below the field when selection density requires more typing width.
- The public additions are `SelectOption.custom`, MultiSelect `chipsPlacement`, and non-editable MultiSelect `renderSummary`; no runtime dependency or public icon export is added.

## Update (2026-12-31): closed editable draft and list reopening

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

When an editable Select or MultiSelect input changes while its option popup is
closed, the component uses that event's exact draft and requests the popup to
open without reseeding from the committed label. Further edits continue in the
open field. For Select, typing changes the displayed draft and opens matching
options; it does not commit `null`. MultiSelect keeps its selected chips while
editing its separate query. Typing, paste, composition and deletion follow the
same draft path; composing Enter does not create an option.

The committed value, hidden form value and value-change callbacks remain
unchanged until a new option is selected or an existing explicit removal action
is used. Escape, blur and Tab discard the draft and restore the committed
display. If a controlled parent keeps the popup closed, the draft still reaches
the input and open request but the closed rendering contract remains with that
parent.

Alternatives rejected: committing `null` on the first edit makes typing change
form submission and cannot distinguish a draft from an intentional removal;
reopening only on arrow keys leaves ordinary typing, paste and IME edits broken.
The draft-only contract preserves the form-value rules above and gives a direct
keyboard edit path. Regression checks cover open and closed popup states,
`FormData`, callbacks, paste/IME, controlled refusal and dismissal restoration.

## Update (2026-12-31): editable field activation and action focus

Owner approval: 2026-12-31 (T4 addendum #33–36/#40).

In editable `MultiSelect`, an enabled field's passive surface is an activation
target. A primary click directly on that surface focuses the inline input and
begins editing synchronously; the passive mousedown does not move focus to the
wrapper. A disabled field, an interactive adornment or nested target, a
prevented event, or a non-primary click does not activate the field. Caller
handlers retain their normal cancellation behavior. This contract is specific
to editable `MultiSelect`; `Select` adds no field-level activation handlers.

Chip removal and Clear remain separate actions from field activation. Removing
a chip affects only that chip; Clear removes enabled and raw selected values
while preserving disabled selected values. When the popup is closed, either
action restores focus to the editable input without reopening the popup. A
controlled parent may refuse an open request, so restoring focus does not
change the controlled popup state.

Standalone `Tag` remains caller-provided display content. `MultiSelect` owns a
separate named Remove action for each chip; callers do not turn the `Tag`
content itself into the removal control.
