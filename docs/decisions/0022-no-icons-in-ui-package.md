# ADR 0022: Internal icon primitives and external icon libraries

Status: accepted (2026-12-29)

## Context

The owner tightened the icon rule after `Select`/`MultiSelect` added a search
mark and consumers asked where icons should come from. The kit targets Mini
Apps and plain React/PWA apps without a runtime icon dependency, while apps,
docs and Storybook already use the pinned `@tabler/icons-react` `3.60.0` set
(ADR 0018). Product/content icons in components must stay caller-provided;
some controls still own small default affordances (chevrons, check, close,
calendar/clock picker marks, search mark) that must render without forcing
every consumer to pass an icon for basic use.

## Decision

- `packages/minis` has **no icon-library dependency or import** and never
  exports icon components from the root barrel, any subpath or a public icon
  set. The package manifest keeps only its runtime dependencies
  (`@floating-ui/react`, `cn`, `tailwind-variants`).
- Product/content icons (option icons, action `before`/`after`, `icon`,
  `checkedIcon`/`uncheckedIcon`, `renderOption`/`renderValue`, `renderTag`-like
  content, etc.) come from the caller through `ReactNode` slots/props and are
  supplied by third-party libraries (`@tabler/icons-react`) in consumer apps
  and Storybook stories.
- The exception is strictly internal: `packages/minis/src/components/ui/icons.tsx`
  holds private, non-exported default icon primitives used only by library
  components for affordances they own by default:
  `ChevronDownIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `CheckIcon`,
  `CloseIcon`, `CalendarIcon`, `ClockIcon` and `SearchIcon`. They are imported
  only by internal UI components, never re-exported, never documented as a
  consumer icon set and never exposed as a package subpath.
- `apps/docs`, `apps/playground` and `packages/storybook` use the pinned
  `@tabler/icons-react` `3.60.0` for chrome and story/demo content. Do not
  create bespoke icon components in apps when the third-party set covers the
  need. Existing non-icon illustrations (story placeholders and image sources)
  stay content, not icon components.
- Shared internal pieces are named for their shared responsibility or
  established domain family rather than their first consumer, and stay scoped
  to actual callers (AGENTS.md "Shared Names"):
  `FieldPopup` / `useFieldPopup` (the width-based field popup used by the
  date/time pickers and custom selects), `OptionPopup` (the shared
  option/listbox/search core), `useEditableOptions`, `resolveMotionConfig`,
  `selection-geometry` and `easing`. `FieldPopupTrigger` stays module-private
  and `useFieldPopup` takes a caller-supplied `focusSelector`; the wide
  Popover defaults to 20rem capped to the viewport.
- Guard coverage lives in the UI barrel test: no icon library appears in
  `packages/minis/package.json` dependencies or source imports; icon primitives
  are not present on the root package exports; the package has no icon subpath;
  the internal icon module stays present and private.

## Update (2026-12-31)

`TableHead` adds a private `FilterGlyph` inline SVG for its filter trigger and
uses the existing private `CheckIcon` to mark an active filter. Its sort state
indicator is a decorative text arrow. These are component-owned affordances;
none is re-exported, and content icons still come from caller-provided
`ReactNode` values.

## Consequences

- Consumers get working chevrons, checks, close marks, picker icons and a
  search mark without installing an icon library; custom content icons remain
  fully caller-owned.
- `packages/minis` stays icon-dependency free and its public surface contains
  no icon exports. Renaming the shared field popup to `FieldPopup` /
  `useFieldPopup` avoids confusion with the Overlays category and keeps the
  internal naming neutral for future consumers.
- Apps and stories continue using one pinned Tabler set instead of growing
  bespoke icon components.
