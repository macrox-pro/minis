# ADR 0026: Button and ButtonGroup toggle mode

Status: superseded by ADR 0037 (2027-01-02)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

Context: Button is an action by default and ButtonGroup currently provides
layout only. Toggle examples need a real pressed state, while a new separate
Toggle family would duplicate Button styling and names.

Decision: Native Button gains opt-in `pressed`, `defaultPressed` and
`onPressedChange` props for standalone toggles. ButtonGroup gains opt-in
`toggleMode="single" | "multiple"` with controlled/uncontrolled `value`,
`defaultValue` and `onValueChange`. Managed children are native Buttons with
unique string `value`s; the group owns their pressed state and sets
`aria-pressed`. Single mode allows no selection and clicking the selected item
clears it. Multiple mode toggles membership and preserves insertion order.
Loading, disabled or prevented activation does not change selection. Ordinary
buttons and layout-only groups retain their current behavior.

The group is a labelled `role="group"`; its buttons remain separate native
Tab stops with Space and Enter activation. Do not use radio semantics or
arrow-key navigation. Toggle mode is limited to native Button because custom
roots and links do not provide the same disabled and pressed contract. Update
the Icon Only example to use labelled, correctly sized managed toggle buttons.

Alternatives rejected: only adding independent `aria-pressed` props gives no
synchronized group state; a new Toggle/ToggleGroup family duplicates Button
and introduces unrequested public names; radio semantics would promise a
different selection and keyboard model. The opt-in group keeps action behavior
unchanged and uses familiar button semantics. Evidence: Radix ToggleGroup and
MUI ToggleButton both document exclusive and multiple selection, while the
[ARIA radio pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) requires
arrow-key behavior that a deselectable toggle group does not implement:
[Radix ToggleGroup](https://www.radix-ui.com/primitives/docs/components/toggle-group),
[MUI Toggle Button](https://mui.com/material-ui/react-toggle-button/).

Consequences: managed group children must be Buttons with unique values and
must not also provide standalone pressed state. Keep selected styling
distinguishable from keyboard focus for every variant. Verify controlled
rejection, single deselection, multiple toggles, disabled/loading behavior,
event cancellation, accessible names and ordinary action parity.

## Update (2027-01-01)

The owner approved renaming the public prop from `mode` to `toggleMode` for
clearer API intent. Values remain `'single' | 'multiple'`; omitting the prop
continues to render a layout-only group. There is no `'none'` value because
omission already represents the non-managed behavior. Selection, disabled,
accessibility and keyboard behavior are unchanged.

## Update (2027-01-02): separate action and toggle controls

This decision is superseded by [ADR 0037](0037-toggle-controls.md), accepted
2027-01-02. Button and ButtonGroup are grouping-only; Toggle and ToggleGroup
own pressed and selection semantics. Remove the former Button pressed props
and toggled variant and the ButtonGroup value/toggleMode API. Migrate standalone
pressed buttons to Toggle and managed groups to ToggleGroup with array values.
Native Button value remains a form attribute. The original contract above is
kept as historical context only.
