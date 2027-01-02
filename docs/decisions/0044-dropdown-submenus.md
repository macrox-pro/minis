# ADR 0044: Nested Dropdown menus on desktop and touch

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

ADR 0035 defines Dropdown as a flat, data-driven command menu. Product examples need commands with nested actions. Desktop has room for a cascading submenu, while a 320px viewport cannot reliably show a second panel without clipping or excessive horizontal compression. Touch cannot depend on hover. The solution must preserve the root command-menu contract, focus and host Back ownership, and avoid creating a second modal surface.

## Decision

Extend DropdownItem recursively with optional items: readonly DropdownItem[]. No new compound trigger, item, mode or action exports. An absent items field is a leaf command. An empty items array is an unavailable branch. A disabled branch remains discoverable/focusable like the current disabled menu item but cannot open or dispatch. Require stable unique ids throughout the tree and an acyclic hierarchy.

Add backLabel, defaulting to the shared Back label, and typeaheadDelay, defaulting to Floating UI’s current 750ms reset. Keep existing root open/disabled/placement/action props and controlled refusal behavior. An enabled leaf invokes onAction once and then requests root close. Parent rows never invoke onAction. Empty or disabled branches never open.

### Desktop cascade

Use the installed Floating UI menu and floating-tree primitives for one menu surface per open level. Keep each parent trigger as the menu item reference, without wrapping it in another button. Use one leading decorative icon at most and one trailing aria-hidden CSS chevron for a branch. Long labels wrap. Give each child menu an accessible name from its parent trigger; branch rows expose menu popup, expanded and controls state while mounted. Disabled items use aria-disabled rather than native disabled.

On fine-pointer desktop, hover opens the pointed branch immediately without moving keyboard focus. Use Floating UI safePolygon to keep a submenu open during diagonal pointer transit; do not add a hover-open/close timer. Click enters the first child command. Enter, Space or the inline forward arrow opens a branch; ArrowDown enters at the first command and ArrowUp at the last. At each level, Up/Down wrap through enabled and disabled rows, Home/End go to edges, and typeahead searches that level. Reverse arrow returns to the parent trigger; horizontal direction reverses in RTL.

There is at most one active branch per depth. Opening a sibling closes the divergent subtree. Escape, host Back or reverse arrow closes only the deepest level and returns focus to its parent. A second dismissal closes the root and restores the enabled connected root trigger. One root host Back registration owns the whole menu tree; do not register each submenu. Outside press closes the tree while preserving a focusable outside target. Tab and Shift+Tab leave the tree to the natural destination; they are not trapped.

Use logical end/start placement with flip and shift, available width/height clamping, local scrolling and autoUpdate. Close a child if its reference becomes hidden. Across portals, treat descendants as inside for outside press and focus-out checks.

### Touch, pen and narrow viewports

On touch/pen, or below the existing 48rem narrow boundary, use one anchored menu panel as a drill-down. Opening a branch replaces the current rows in that panel. The accessible panel label follows the current parent. Add one top Back menu item labelled with backLabel and the parent name. Focus the first child on entry. Back, Escape, host Back and reverse navigation return to the matching parent and restore its focus; Home/Up can reach Back. Do not leave aria-controls pointing at an unmounted submenu or keep focus in a hidden item.

Preserve the active item id when a hybrid viewport changes between cascade and drill-down. The normal floating enter/exit motion remains, with submenu durations forwarded through the shared motion prop. Do not add another level-specific transition. Modal Sheet and focus-trap behavior are not part of mobile Dropdown.

### Tree changes and activation

When items are removed, disabled or reordered, prune invalid open paths and stale refs, close descendants and restore the nearest enabled surviving parent or root trigger. A blocked or controlled-refused close must not steal focus. A cancelled event never dispatches an action. Every enabled leaf has one activation path and fires once.

## Alternatives rejected

- Keep flat items and build a separate keyed submenu map: splits parent and child identity, permits orphan branches and adds a second data structure.
- Add compound Submenu, SubmenuTrigger and SubmenuContent exports: duplicates the existing recursive data-driven API and expands the public surface.
- Cascade on every device: a second panel clips or compresses at narrow widths and relies on a pointer model that touch does not have.
- Use Sheet on mobile: adds dialog focus trapping, a second host Back owner and modal dismissal behavior to a nonmodal command menu.
- Use accordion rows: can show multiple levels at once and does not provide a clear one-level menu navigation path.
- Add a hover delay: Floating UI safePolygon handles diagonal transit without an artificial timer, and the keyboard/click path already opens deterministically.

The criteria are data continuity, menu semantics, desktop spatial context, touch reachability, one focus and Back owner, no new timing gate, collision handling and reuse of the installed positioning primitives.

## Migration and breaking changes

Existing flat DropdownItem values remain leaf items and keep their behavior. Add items to a row to make it a branch. Empty arrays are unavailable branches, not leaves. Existing public Dropdown names and exports are unchanged. This supersedes ADR 0035’s flat-only exclusion.

## Consequences and verification

Three nested levels can be traversed without introducing a new exported item API. Test desktop click, hover, diagonal movement, keyboard, RTL, typeahead, disabled/empty/dynamic branches, controlled refusal, outside press, focus restoration and root-only LIFO host Back. Test touch drill-down/back, hybrid pointer changes, resize, long labels, all viewport corners, local scroll, nested-modal outside detection and portal cleanup at 320px and 1024px+. Verify no duplicate leaf action, no hidden active item, no dangling aria-controls and no regressions in Popover/Tooltip/FloatingSurface. Include reduced-motion checks and no new delay constants.

## References

- [WAI-ARIA Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) and [Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/).
- [shadcn Base Dropdown Menu](https://ui.shadcn.com/docs/components/base/dropdown-menu), [Radix Dropdown Menu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu), and installed [Floating UI useHover](https://floating-ui.com/docs/usehover) and [FloatingTree](https://floating-ui.com/docs/floatingtree).
- [Base UI submenu trigger](https://unpkg.com/@base-ui/react@1.10.0/menu/submenu-trigger/MenuSubmenuTrigger.js), [Mantine MenuSub](https://github.com/mantinedev/mantine/blob/9.9.3/packages/@mantine/core/src/components/Menu/MenuSub/MenuSub.tsx), [MUI Menu](https://github.com/mui/material-ui/blob/v9.6.0/packages/mui-material/src/Menu/Menu.js), and [Foundation Drilldown](https://get.foundation/sites/docs/drilldown-menu.html), accessed 2027-01-02.
- [ADR 0035](0035-dropdown.md) is retained with a dated supersession note; [ADR 0045](0045-timing.md) owns duration propagation.
