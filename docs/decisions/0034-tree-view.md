# ADR 0034: TreeView

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2; binding amendment #70; independent reviews T11 #83 PASS, T12 #86 PASS).

## Context

Minis needs a hierarchical tree for nested, expandable lists (folders, categories, nested navigation) with the WAI-ARIA tree pattern: `tree`/`treeitem`/`group` roles, roving focus, expand/collapse and selection separated, keyboard navigation and disabled branches. Existing components do not provide that model: `Accordion` is a flat set of disclosure headers with heading/button semantics, a plain nested list with disclosure buttons has no tree keyboard contract, and `Cell`'s pressable mode adds `role="button"`, `aria-pressed` and Enter/Space activation that conflict with treeitem semantics. The owner explicitly decided that `TreeView` must not reuse `Cell` for tree rows.

## Decision

Add `TreeView` in the **Collections** catalog with the standard public trio `TreeView`, `treeViewVariants`, `TreeViewProps` and an exported `TreeViewItem` type. The component owns its tree row recipe and keyboard/focus behavior in `packages/minis/src/components/ui/tree-view.tsx`.

### Public API

- Items: `items: readonly TreeViewItem[]` where `TreeViewItem = { id: string; label: string; icon?: ReactNode; disabled?: boolean; children?: readonly TreeViewItem[] }`. IDs are caller-supplied, unique and stable; the component uses them for expansion, selection and focus repair. `icon` is optional caller content (decorative in the row).
- Expansion: controlled/uncontrolled `expanded?: readonly string[]`, `defaultExpanded?: readonly string[]` (default `[]`), `onExpandedChange?: (expanded: readonly string[]) => void`.
- Selection: controlled/uncontrolled single selection `value?: string | null`, `defaultValue?: string | null` (default `null`), `onValueChange?: (value: string | null) => void`. Selection is independent of focus; there is no cascade to descendants and no multi-select or checkbox selection in v1.
- Root native props (`aria-label`/`aria-labelledby`, `className`, `ref` to the tree root) follow the standard component convention. Controlled/uncontrolled state uses `useControllableState`: controlled wins, one callback per user change, no callback on prop sync, no optimistic rejection.
- No virtualization in v1; a large-tree benchmark would be required before adding active-item/ARIA virtualization complexity.

### DOM and ARIA

- Root: a `ul` rendered with the existing `List` primitive, carrying `role="tree"`, `data-slot="tree-view"`, the component ref, and the caller's accessible name (`aria-label` or `aria-labelledby`).
- Items: each node is an `li[role="treeitem"]` with `data-slot="tree-view-item"`. Each has an explicit accessible name through `aria-labelledby` pointing to its own unique label span id (`data-slot="tree-view-label"`), so an expanded group subtree cannot pollute the item name. Branches expose `aria-expanded` (true/false) only when they have children; every selectable item exposes `aria-selected` reflecting the single selected id; disabled items expose `aria-disabled="true"`. A disabled branch exposes the collapsed state.
- Nested groups: an expanded branch renders a nested `List` with `role="group"` inside the parent `li`; groups are rendered only for expanded branches, so hidden descendants leave the DOM and the accessibility tree.
- Effective expansion: `branch && !disabled && expanded.includes(id)`. A disabled branch is always collapsed and its descendants are skipped in rendering, tab order, navigation and typeahead even when a controlled `expanded` array contains its id. Selecting or expanding is a no-op on disabled items.
- Row content: a private row recipe inside `tree-view.tsx` (not exported, not `Cell`) renders one leading decorative `ChevronDownIcon` branch marker rotated when closed (private icon per ADR 0022, hidden from assistive technology), one optional caller `icon`, the label span and selected/focus styling. Items are indented by depth; long labels wrap; the root scrolls locally if needed. The row contains no nested focusable buttons; the disclosure is a pointer target within the roving treeitem.

### Keyboard, pointer and focus

- **Roving tab stop**: exactly one treeitem has `tabIndex=0`: the selected node when it is visible and enabled, otherwise the first visible enabled node. A hidden selected node (under a collapsed or disabled ancestor) is retained in state and `aria-selected`, but is never a tab stop. When no enabled visible node exists there is no tab stop. Moving focus with the keyboard does not change `value`.
- **Focus repair**: when the currently focused/roving node is removed, hidden by collapse or disabled by new items/controlled changes, move focus by stable id to the nearest surviving enabled ancestor, then to the first visible enabled node; never steal focus when it is outside the tree; leave no tab stop if nothing enabled is visible. Reordering preserves the stop/focus on the same id when it survives.
- **ArrowDown / ArrowUp**: move focus to the next/previous visible enabled node, skipping disabled nodes and subtrees.
- **Home / End**: first/last visible enabled node.
- **ArrowRight**: on a closed branch, expand it and keep focus; on an open branch, move focus to its first enabled child; on a leaf or disabled node, no-op.
- **ArrowLeft**: on an open branch, collapse it; otherwise move focus to its parent when one exists; on a disabled node, no-op.
- **Enter**: on a branch, toggle expansion only (do not select); on an enabled leaf, select it; on a disabled node, no-op.
- **Space**: select the focused enabled node (branch or leaf); on a disabled node, no-op.
- **Typeahead**: a buffered printable-character search matches visible enabled node labels and wraps through the visible enabled nodes from the current focus; hidden/disabled nodes are ignored.
- **Click/tap**: clicking the disclosure region (`ChevronDownIcon` area) toggles expansion only and never changes selection; clicking the label/rest of the row selects only; disabled rows are inert. Nested events fire once (no double activation from disclosure inside the row).

### UX map

- **Hierarchy**: depth indentation shows nesting; branches show a rotated chevron; selected nodes use the outline/fill selection style; disabled nodes are muted.
- **Expand/collapse**: chevron click/tap or Enter on a branch toggles it; Right/Left expand/collapse or enter/return to parent; descendants are removed/added from the DOM.
- **Selection**: label click/tap, Space anywhere on an enabled node, Enter on an enabled leaf, or a controlled value selects; expansion never changes selection.
- **Disabled**: disabled nodes stay visible for context but are skipped by keyboard/typeahead and do nothing on click; disabled branches cannot expand and their subtree is hidden.
- **Focus**: entry lands on the selected visible node or first enabled node; arrow keys move focus independently of selection; collapse/removal repairs focus to a surviving ancestor/first node.
- **Long content**: labels wrap, the tree scrolls locally when tall, no page-level horizontal overflow; works at 320px and 1024px.

### Reuse and boundaries

- Reuse `List` (`ul`) for the tree and nested groups, `useControllableState`, `tv` through `src/lib/cn.ts`, existing spacing/typography/selection tokens, and private `ChevronDownIcon` from the internal icon set (ADR 0022).
- Do not reuse `Cell` (owner decision #28: Cell's button semantics and pressed state conflict with treeitem); use a private row recipe. No `Collapse` animation is needed because hidden groups are conditionally omitted, which also removes hidden descendants from assistive technology without motion complexity.
- Extract `src/lib/tree-view.ts` only if standalone traversal/focus-repair logic is shared or independently complex; keep flattening local otherwise (shared names and narrow abstractions per AGENTS.md).
- No new runtime dependency, no icon export, no new tokens, no overlay/portal or host Back usage.

## Alternatives rejected

1. **Nested lists with disclosure buttons**: simple markup but no tree roles, roving tab stop, arrow-key model or focus repair; disclosure buttons add many tab stops instead of one composite widget.
2. **Reuse `Accordion` or `Collapse` as the model**: Accordion is flat with heading/button semantics and cannot express nested tree navigation or selection separate from focus.
3. **Reuse `Cell` rows with role overrides**: Cell pressable mode injects `role="button"`, `aria-pressed` and Enter/Space click behavior; composing treeitem semantics around it couples behavior and risks duplicate activation. The owner explicitly rejected Cell for tree items.
4. **Multi-select, checkbox cascade, drag-and-drop or virtualization in v1**: adds state, keyboard conventions and virtual-focus complexity without an approved caller or measured large-tree requirement.
5. **Animated group collapse/expand**: adds motion/reduced-motion and hidden-descendant accessibility complexity for no required animation; conditional groups are simpler.

Evidence: WAI-ARIA Authoring Practices Tree View pattern defines `tree`/`group`/`treeitem`, roving focus, expand/collapse and selection keys; MUI X Tree View and Ant Design Tree document comparable keyboard navigation; Minis `List`, `useControllableState` and private icon inventory are existing pieces; T5 #30/#31 and T12 #70 R9 record the reuse correction and precision requirements.

## Consequences

- Adds Collections `TreeView` (component, recipe, props type) and exported `TreeViewItem`; tree rows are owned by this component, `Cell` is unchanged.
- The integration owner updates barrels, catalog, generated docs and `docs/llms.txt`; no dependency changes.
- Verification: tests on one nested hierarchy cover accessible names (`aria-labelledby` excludes icon/group subtree), branch-only `aria-expanded`, `aria-selected`, disabled forced collapsed with controlled expansion and skipped subtree, roving tab stop rules (selected visible vs first enabled, hidden selection not tabbable, no stop when none), focus repair by stable id on reorder/removal/collapse without stealing external focus, Up/Down skipping disabled, Home/End, Right (closed branch expand, open branch first enabled child, leaf no-op), Left (open branch collapse, otherwise parent), Enter/Space/click separation (branch Enter toggles only, Space selects any enabled node, label click selects only, leaf Enter selects), typeahead over visible enabled labels with wrap, controlled/uncontrolled state and callback counts, and no double nested activation. Storybook: one nested hierarchy with long labels, selected and disabled nodes (plus controlled/disabled states as needed); browser evidence checks keyboard-only flow, disclosure vs selection touch targets, role/state spot check, 320/1024 widths, wrapping, local scroll and light/dark/accent themes.
