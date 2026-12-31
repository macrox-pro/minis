# ADR 0029: Table headers, filtering and footer

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2, amendments #65/#66/#70/#75).

Context: Table is a native table component; its existing markup supports
captions, row headers and ordinary document tables. Sorting and filtering need
header controls, state communication and a summary without turning the
component into a data-grid framework.

Decision:

- Preserve the native Table, TableRow and TableCell contract. Add `TableHead`
  (`th`, `scope="col"` by default) and `TableFooter` (`tfoot`), each with a
  recipe and props export. Do not add a table state hook or a runtime TanStack
  Table dependency.
- `TableHead` optionally owns controlled `sortDirection`, `onSort`, `disabled`
  and filter props. Its sort button cycles none → ascending → descending → none;
  callers replace the prior sorted column. Only the active header exposes
  `aria-sort`. Filter trigger uses the stable accessible name `Filter {label}`,
  `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` only while
  open. When active, a visually hidden description and decorative check expose
  the state without changing the trigger name or using `aria-pressed`.
- The filter editor reuses FieldPopup: Popover at wide widths and Sheet below
  48 rem. Live edits update caller-owned state; Clear affects that column and
  closing does not roll edits back. Focus goes to the first tabbable content
  control, then an enabled footer action, then the focusable surface. After
  accepted close restore the connected trigger unless Tab/outside already
  placed focus at a valid destination; recover to the header/scroll region if
  that trigger is disabled or removed.
- The app owns sorting and filter state. Filter values are a string search or
  an array of exact choices keyed by stable column id. Empty string and empty
  array clear a filter; `false` and `0` remain active. Search is case
  insensitive and does not trim. Choices are OR within one column; columns are
  ANDed. Apply filters before stable sort. Sort strings with an explicit locale
  collator, numbers numerically, nulls last in either direction, and preserve
  source order for ties without mutating input. Remote callers send the same
  state and apply only the latest live response.
- Keep the controlled state shape compatible with TanStack Table but enable
  `manualSorting`, `manualFiltering`, and either `manualPagination: true` or
  `autoResetPageIndex: false` when using the Minis algorithm; do not apply a
  second row-model transform. Recreating row data each render without disabling
  auto-reset queues pagination resets in a loop. Clear filters preserves
  sorting.
- `TableFooter` remains native and supports caller content. Examples show a
  polite filtered/total count, clear action, loading state and empty state.
  Keep table cell fallback selectors scoped away from data-slot subcomponents;
  horizontal scrolling belongs on a named, focusable outer region.

Alternatives rejected: preserving native-only markup leaves no header or filter
UI; adding a generic `useTable` duplicates app/TanStack state and expands the
SDK; a data-grid adds a second keyboard model and is unnecessary for ordinary
tables. Multi-sort needs another touch interaction and secondary-sort
announcements beyond the current single `aria-sort` contract. Controlled
header signals keep server and local state at the application boundary.

Evidence: WAI-ARIA sortable table examples use native headers and buttons;
MUI's TableCell defaults header cells to column scope. TanStack's sorting
defaults differ on null peers and descending order, so the Mini App example
defines normalization rather than relying on implicit defaults:
[WAI-ARIA sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/),
[MUI TableCell](https://mui.com/material-ui/api/table-cell/),
[TanStack sorting](https://tanstack.com/table/latest/docs/guide/sorting).

Consequences: API documentation and stories must show controlled sorting and
filtering state and the exact row algorithm. Tests cover a full sort/filter/
clear interaction, stable/null sorting, false/0 and externally empty filters,
footer counts, focus recovery, one visible filter heading at both widths,
native row-header markup and keyboard behavior in the Popover and Sheet.
