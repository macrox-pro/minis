# ADR 0024: Select and MultiSelect drafts, virtualization and disabled options

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

Context: Editable Select replaces the closed input's draft with its committed
label after a choice, so a user cannot immediately type to clear or replace the
display without refreshing focus. OptionPopup also mounts every filtered row;
large lists therefore create work proportional to the entire list, and a
virtual window must keep the active descendant mounted for assistive
technology. Disabled rows need to remain discoverable without looking or
behaving like choices.

Decision:

- Amend the draft contract in [ADR 0023](0023-inline-editable-select.md): the
  first closed-field edit uses the exact input event draft and requests the
  popup open without reseeding. Editing does not change committed selection,
  hidden form values or callbacks. Escape, blur and Tab restore committed
  display. MultiSelect retains chips while its query is edited.
- Both controls add `virtual?: boolean`. Omitted means automatic windowing
  above 50 filtered rows, counting a Create row; `true` forces windowing and
  `false` renders all rows for assistive-technology browsing. The existing
  OptionPopup listbox remains the scroll element. Measure mounted rows for
  variable content, use small overscan and duplicate-safe keys, scroll the
  active logical index into view, keep an active row mounted, and expose
  one-based `aria-posinset` and `aria-setsize` for the full logical option set.
- Add `@tanstack/react-virtual` as a Minis runtime dependency. The package is
  used only in the shared option popup; it does not become a public API. Use
  `^3.15.5`: it was the latest release outside the 24-hour quarantine when
  installation ran (3.15.6 had not yet matured), and its React/React DOM peers
  include version 19.
- Disabled options remain in the listbox reading order with muted content,
  `data-disabled` and `aria-disabled="true"`. They do not receive active,
  hover or selection behavior and are skipped by keyboard/typeahead selection.
  A selected disabled value keeps its selected check; MultiSelect keeps its
  selected chip locked.

Alternatives rejected: rendering every option avoids virtual accessibility
tradeoffs but retains list-size-proportional DOM; opt-in-only virtualization
leaves callers responsible for remembering performance settings; an automatic
threshold gives short lists their existing DOM and windows long lists by
default. Hiding disabled rows removes useful context, while opacity alone does
not communicate semantic unavailability. The `virtual={false}` escape hatch
lets assistive-technology users request the complete DOM at the cost of list
rendering work. No public row-height or overscan knobs are added.

Evidence: Gravity UI documents a 50-item virtual threshold; Ant Design exposes
`virtual={false}` when full-list screen-reader access is needed; TanStack
Virtual supports virtualizer measurement and scroll-to-index:
[Gravity Select](https://gravity-ui.com/components/uikit/select),
[Ant Design Select](https://ant.design/components/select/),
[TanStack Virtual](https://tanstack.com/virtual/latest/docs/introduction).
The active-descendant listbox relationship follows the
[WAI-ARIA listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/).

Consequences: OptionPopup owns one shared windowing path for Select and
MultiSelect. Tests and stories must cover short-list parity, distant keyboard
navigation, filtering, variable-height rows, Create, disabled rows, active
descendant mounting, SSR and narrow Sheet scrolling. DOM counts and option
work must be measured on hundreds or thousands of options.
