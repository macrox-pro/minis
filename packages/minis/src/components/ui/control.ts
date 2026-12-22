/**
 * Shared class strings for the text field controls (Input, Select, Textarea).
 * Internal to the library; never re-exported from the package barrels.
 */

/** Base classes every text field control renders on its visible element. */
const fieldBase =
  'w-full rounded-control border border-border bg-background text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)'

/** Per-size height and inline padding for the text field controls. */
const fieldSizes = {
  sm: 'h-control-sm px-(--minis-padding-control-sm)',
  md: 'h-control-md px-(--minis-padding-control-md)',
  lg: 'h-control-lg px-(--minis-padding-control-lg)',
} as const

export { fieldBase, fieldSizes }
