# ADR 0037: Separate action and toggle controls

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

Button and ButtonGroup previously combined ordinary actions with optional pressed-state behavior under ADR 0026. That made an action button’s HTML value overlap with a selection value, gave a layout group selection state, and kept toggle examples out of a component family with explicit pressed semantics. The approved contract gives each responsibility one owner while preserving native command behavior and the existing public Button and ButtonGroup names.

## Decision

Button remains a native action control. Remove its toggled visual variant, pressed, defaultPressed and onPressedChange props, internal pressed state and toggle context. Keep the native HTML button value attribute for forms. ButtonGroup remains a grouping-only div with its existing ref and native props, role=group, aria-label/aria-labelledby, horizontal default orientation, optional vertical orientation and stretched layout. Remove toggleMode, value, defaultValue, onValueChange, group selection context and selection-driven disabled propagation. Nested groups join only their own direct child buttons. Each enabled action remains a separate Tab stop; native click, Enter and Space activation remain, with no arrow-key interception.

Add Toggle as a native button with a stable accessible name and controlled/uncontrolled pressed state: pressed, defaultPressed and onPressedChange. Its value is an optional nonempty sibling identity for ToggleGroup, not a form value. Toggle defaults to the ghost variant; outline is the other supported variant. Reuse Button’s size and focus treatment and retain its button dimensions. The pressed treatment uses the semantic secondary background and an inset current-color ring without changing layout. Toggle does not expose Button’s link, custom-root, loading, gradient or effect behavior and adds no hidden form input. Its type is button by default.

Add ToggleGroup as a labelled div with role=group and a ref. It accepts horizontal/default or vertical orientation, stretched and disabled flags, multiple=false, controlled or default readonly string-array value, and onValueChange with the next readonly string array. Shared size and variant defaults may be overridden by an item. Children are Toggle instances rendered through ButtonGroup so the existing direct-child join behavior is reused. A single group contains zero or one selected value; choosing the selected item clears it. Multiple mode adds and removes values in selection order. Deduplicate input arrays and keep only the first value in single mode. Keep controlled values that temporarily have no rendered child. Missing item values are inert and nonempty sibling values must be unique.

When a Toggle is inside the nearest ToggleGroup, the group owns its pressed state and callback; standalone pressed props are ignored there. A native click runs its caller handler first, and preventDefault vetoes the selection change. Controlled groups wait for the next prop. A selection request fires once. Nested ToggleGroups establish independent selection and keyboard scopes.

ToggleGroup has one roving Tab stop: initially the first enabled pressed item or the first enabled item, then the last active enabled item. Recover to a surviving enabled item after removal or disable; an all-disabled group has no item stop. Arrow keys move in the orientation’s direction and wrap, horizontal movement reverses in RTL, and Home/End move to the edges. Focus alone never selects. Disabled items are skipped, and events from a nested group do not move the outer group. Space and Enter use native button activation. The component remains a button toggle group, not a radio group or toolbar.

Styling uses existing tv recipes through src/lib/cn.ts and existing semantic tokens. Toggle renders Button through JSX; ToggleGroup renders ButtonGroup through JSX. Export Toggle, ToggleProps, toggleVariants, ToggleGroup, ToggleGroupProps and toggleGroupVariants through the established barrels. No new dependency or icon export is added.

## Alternatives rejected

- Keep state on Button and ButtonGroup: mixes native form values with selection identities and leaves action grouping stateful.
- Add a separate ToggleGroupItem: duplicates Toggle and introduces a second item API where Toggle already supplies the native button, stable label and pressed state.
- Require a selected value in single mode: prevents users from clearing the current choice and differs from a toggle control.
- Keep independent Tab stops or use radio semantics: independent stops do not match the approved composite group model; radio semantics promise a different selection contract and required arrow-key behavior. The one-stop model trades fewer Tab stops for the Base ToggleGroup keyboard pattern.
- Use toolbar semantics: it would impose toolbar-specific roving focus on ordinary command ButtonGroups.
- Use unrelated flat groups for nested commands: it cannot express the parent and child grouping hierarchy without extra wrapper behavior.

The criteria are semantic ownership, native form/action behavior, predictable controlled arrays, no duplicate public surface and parity with the approved reference keyboard model.

## Migration and breaking changes

Remove Button pressed, defaultPressed and onPressedChange, the toggled variant, and ButtonGroup toggleMode/value/defaultValue/onValueChange. Replace standalone pressed Buttons with Toggle. Replace managed ButtonGroup selection with ToggleGroup and Toggle children; convert the former single scalar to [] or [value], and set multiple for arrays. Keep ordinary Buttons and layout-only ButtonGroups unchanged. Existing Button value remains an HTML form attribute and is not a selection API.

This explicitly supersedes ADR 0026. No published export is renamed.

## Consequences and verification

Action groups keep native Tab order, form values and ordinary activation. ToggleGroup adds the approved one-stop keyboard model, so migration can reduce the number of Tab stops inside a selection group. Tests must cover controlled refusal, uncontrolled single clearing and multiple insertion/removal order, click cancellation, no duplicate callback, labels, refs, form submission, no implicit Toggle submit, dynamic disabled/removal recovery, vertical and RTL navigation, nested scope isolation and negative types for removed Button APIs. Storybook moves standalone and managed toggle demonstrations to Toggle/ToggleGroup and leaves Button/ButtonGroup examples for actions and grouping. Verify touch at 320px and keyboard/mouse at 1024px in light/dark schemes with visible focus.

## References

- [shadcn Base Toggle](https://ui.shadcn.com/docs/components/base/toggle), [ToggleGroup](https://ui.shadcn.com/docs/components/base/toggle-group), and [ButtonGroup](https://ui.shadcn.com/docs/components/base/button-group), accessed 2027-01-02.
- Pinned shadcn Base implementation at [toggle.tsx](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/toggle.tsx) and [toggle-group.tsx](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/toggle-group.tsx), accessed 2027-01-02.
- Installed [Base UI 1.10.0 Toggle](https://unpkg.com/@base-ui/react@1.10.0/toggle/Toggle.js) and [ToggleGroup](https://unpkg.com/@base-ui/react@1.10.0/toggle-group/ToggleGroup.js) implementation; [WAI-ARIA Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/).
- [ADR 0026](0026-button-toggle-mode.md) is retained with a dated supersession note.
