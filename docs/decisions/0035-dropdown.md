# ADR 0035: Dropdown action menu

Status: superseded by ADR 0044 (2027-01-02)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2; binding amendments #67 and #75; independent reviews T11 #83 PASS, T12 #86 PASS).

## Context

Minis needs an anchored action/command menu (edit, duplicate, delete, share and similar commands) that is distinct from a form value control. `Select` and `MultiSelect` are listboxes representing a selected value; a command menu invokes actions and closes, with menu button/menu semantics, roving focus, typeahead, disabled-command handling and focus restoration. Existing `Popover` exposes a non-modal dialog surface without menu item navigation, and `ActionSheet` is a modal bottom overlay. Popular references (Radix DropdownMenu, MUI Menu, Ant Dropdown, Chakra Menu) provide menus, but Minis needs a small v1 contract built from the already installed `@floating-ui/react` primitives and shared overlay plumbing.

## Decision

Add `Dropdown` in the **Overlays** catalog as a flat, data-driven action menu with the standard public trio `Dropdown`, `dropdownVariants`, `DropdownProps` and an exported `DropdownItem` type. It is not a Select replacement and has no selected value or form submission.

### Public API

- `trigger: ReactElement` — one native-button-like trigger accepting native button props and a ref (prefer Minis `Button`). Merge the caller's ref and event handlers; callers' handlers run first and `preventDefault()` cancels the built-in trigger action. Preserve caller `disabled`, `aria-disabled` and loading state. Use the caller's `id` when present, otherwise generate one (`useId`) so the menu can be labelled by the trigger. The trigger exposes `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` pointing to the menu only while effectively open.
- `items: readonly DropdownItem[]` where `DropdownItem = { id: string; label: string; icon?: ReactNode; disabled?: boolean }`. Flat commands only: one optional leading caller icon wrapped in an `aria-hidden="true"` container and one label. No separators, groups, shortcuts, checkbox/radio items, submenus, destructive variants or selected value in v1.
- `onAction: (id: string) => void` — invoked exactly once when an enabled command is activated.
- Open state: controlled/uncontrolled `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean) => void` via `useControllableState` (controlled wins, one request per user change, no callback on prop sync, no optimistic rejection).
- `disabled?: boolean`; `placement?: Placement` defaulting to `'bottom-start'`. Standard `className`, ref and `data-slot` conventions apply; conflicting native props are omitted.

### Effective open and blocking

`effectiveOpen = requestedOpen && !blocked`, where `blocked` is true when the trigger is unavailable (caller `disabled`, `aria-disabled="true"` or loading), `Dropdown` is `disabled`, or `items.length === 0`. This eligibility check takes precedence over controlled `open=true`: a blocked menu never renders and never opens.

When an effectively open menu becomes blocked, immediately hide the menu, clear `aria-expanded`/`aria-controls`, release host Back once, and request close at most once if the parent still requests open. Emit no callback when initially blocked, on repeated renders, on a simultaneous parent close, or on attempted open while blocked. Uncontrolled state resets closed. When eligibility returns, the current controlled `open` state applies again. A non-empty collection of all-disabled items remains an eligible, navigable menu.

### DOM, positioning and overlay

- The menu surface is `role="menu"` with `aria-labelledby` pointing to the trigger id. Commands are native `<button type="button" role="menuitem">`; disabled commands carry `aria-disabled="true"` (never native `disabled`) and stay focusable per the APG menu pattern. Do not add `role="dialog"`, `aria-modal`, a focus trap or listbox/selected semantics.
- Reuse the shared floating plumbing through a narrow internal menu path in `FloatingSurface` (or a dedicated internal menu surface built on the same portal/positioning/host-Back primitives) using the installed `@floating-ui/react`: portal, `flip`/`shift` collision handling, placement, available-height constraint and host Back. Long menus scroll locally within the collision-adjusted viewport even at narrow widths. Do not import consumers from `FloatingSurface`; existing `Popover`, `Tooltip` and `FieldPopup` behavior stays unchanged. No modal `Sheet` on mobile.
- One host Back registration per open menu (LIFO, topmost surface first), released once on accepted close or unmount. Back closes the menu and restores the trigger.

### Keyboard, pointer and focus

- **Opening**: clicking or activating the trigger with Enter/Space opens the menu and focuses the first command; `ArrowDown` opens to the first command, `ArrowUp` opens to the last command. First/last include disabled commands. Trigger activation toggles the menu closed when already open. A blocked trigger never opens.
- **Navigation**: one real roving focus among the menuitems. `ArrowDown`/`ArrowUp` move and wrap through all commands including disabled ones; `Home`/`End` go to the first/last command; typeahead matches all command labels including disabled commands. Use Floating UI list navigation with `disabledIndices: []` to override the implicit disabled skip and typeahead with all labels. An all-disabled non-empty menu remains navigable.
- **Disabled commands**: keep `aria-disabled="true"` and visible focus ring with muted styling; pointer press, Enter and Space are suppressed and never invoke `onAction` or close the menu. Enabled native `type="button"` commands use one click activation path; activation calls `onAction(id)` once and then requests close, avoiding duplicate native Enter activation.
- **Focus manager**: a non-modal `FloatingFocusManager` (`modal={false}`, `initialFocus={-1}` because list navigation owns focus, `closeOnFocusOut`, `returnFocus={false}`) keeps the portal in logical Tab order and applies guards. Do not intercept Tab/Shift+Tab: focus-out closes and leaves focus at the natural destination. Capture the accepted close reason from Floating UI `onOpenChange` and the explicit action/host handlers.
- **Restoration on accepted close**: Escape, outside press and host Back restore the connected enabled trigger after pointer default focus settles. Activation of an enabled command restores the trigger unless the command moved focus elsewhere (for example opened a dialog). On outside press, preserve a valid outside destination: restore only when focus remains in the closing menu or falls to body/document without another destination; an outside input/button keeps focus and receives the first click. Tab/Shift+Tab close while preserving the destination. Never force focus on a refused close while a controlled parent retains open, and do not restore to a disabled or removed trigger.

### UX map

- **Closed**: trigger only, with menu-button ARIA (`haspopup`, collapsed).
- **Open**: click/Enter/Space/`ArrowDown` focuses the first item; `ArrowUp` focuses the last; the menu is anchored `bottom-start` by default, flips/shifts at viewport edges and scrolls locally when taller than available height.
- **Navigate**: arrow keys wrap across enabled and disabled commands; Home/End jump to boundaries; typeahead finds labels including disabled ones; disabled items are focusable, muted and inert.
- **Activate**: enabled command fires once, closes and restores focus unless the action moved it.
- **Dismiss**: Escape and host Back restore the trigger; outside press on inert space restores the trigger; outside press on a focusable control leaves focus there and delivers the click; Tab/Shift+Tab close to the natural next/previous tabbable destination.
- **Blocked**: disabled/aria-disabled/loading trigger, disabled Dropdown or empty items suppress opening even with controlled `open=true`; an open menu transitioning to blocked hides, clears ARIA open state, releases Back and requests close once; unblocking resumes the controlled open state.
- **Touch**: tap trigger opens, tap enabled item activates, tap disabled item is inert, outside tap closes; no modal Sheet is shown.

### Reuse and boundaries

- Extend shared Floating UI plumbing narrowly (`useListNavigation`, `useTypeahead`, `FloatingFocusManager`, portal, host Back) from the installed dependency; no new runtime dependency, no second positioning engine, no `Popover` nesting.
- Prefer a caller `Button` trigger; use a private row recipe in `dropdown.tsx` rather than `Cell` (whose pressable mode carries button/pressed semantics). Use `tv` through `src/lib/cn.ts` and existing tokens; caller icons are `ReactNode`, no icon dependency or export (ADR 0022); no new tokens or safe-area handling.

## Alternatives rejected

1. **`Popover` + `List`**: dialog/list semantics with no menu roving focus, typeahead or disabled-item contract; listbox options represent values rather than one-shot commands.
2. **Full Radix/Chakra-style compound API (labels, groups, checkbox/radio items, submenus, destructive variants, separators)**: large public surface and many interaction/focus paths without approved callers; v1 is intentionally flat commands.
3. **Modal `Sheet` on mobile or reusing `Select`/`FieldPopup`**: turns a command menu into a modal dialog, changes Tab/focus semantics and adds Sheet behavior; an anchored menu fits the command interaction on all widths.
4. **Skipping disabled items or using native `disabled` buttons**: hides unavailable commands from keyboard exploration and removes the focusability APG expects for disabled menu items; all-disabled menus would lose a focus target.
5. **Reusing `Cell` for menu rows**: Cell's button/pressed behavior conflicts with `menuitem` semantics; a dedicated row recipe is simpler and avoids overrides.

Evidence: WAI-ARIA Authoring Practices Menu Button/Menu and Menubar patterns (disabled menu items remain focusable but are not activatable), Radix Dropdown Menu source, MUI Menu, Ant Dropdown and Chakra Menu; installed `@floating-ui/react` 0.27.20 declarations and defaults for `useListNavigation`/`useTypeahead`/`FloatingFocusManager` (`returnFocus`, `closeOnFocusOut`, focus-out reason) recorded in T12 #55/#59/#67/#75; T5 #30.

## Consequences

- Adds Overlays `Dropdown` (component, recipe, props type) and exported `DropdownItem`; the menu owns its semantics and focus behavior, with no changes to Select/listbox behavior.
- Verification: tests cover opening paths (`Enter`/`Space`/click/`ArrowDown` first, `ArrowUp` last, including disabled), wrap/Home/End/typeahead over all labels, disabled commands focusable but inert on click/Enter/Space (no action, no close), all-disabled navigation, exactly-once `onAction` and no duplicate native Enter activation, `effectiveOpen` blocking for disabled/aria-disabled/loading trigger, `Dropdown` disabled and empty items (including controlled `open=true`, transitions, recovery, callback and Back release counts), trigger id generation/ref/handler merging and `preventDefault`, menu `aria-labelledby`/roles with no dialog/`aria-modal`/native disabled, Back LIFO and single release, focus restoration for Escape/Back/outside press (restore on inert space, preserve a focusable outside target and its first click), Tab/Shift+Tab destination preservation, action focus transfer not overridden, refused close not forcing focus, portal logical Tab order, positioning/flip/local scroll. Storybook: one command story with icons, disabled commands and controlled/blocked variants; browser evidence covers keyboard-only and click/touch at 320 and 1024 widths, light/dark/accent themes, narrow scroll/flip, focus rings and reduced motion (no animation is added).

## Update (2027-01-02): recursive submenu items

This decision is superseded by [ADR 0044](0044-dropdown-submenus.md), accepted
2027-01-02. Flat items remain leaf commands, and Dropdown keeps its menu-button
and command semantics. DropdownItem may now contain recursive items. Desktop
uses nested cascading menus; touch and narrow viewports use a one-panel
drill-down with Back. The former flat-only v1 exclusion and its rejection of
submenus are historical.
