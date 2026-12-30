/**
 * Shared class strings for the text field controls (Input, Select, Textarea).
 * Internal to the library; never re-exported from the package barrels.
 */

/** Base classes every text field control renders on its visible element. */
const fieldBase =
  'min-w-0 w-full rounded-control border border-border bg-background text-size-body leading-text font-weight-3 text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-disabled'

/** Per-size height and inline padding for the text field controls. */
const fieldSizes = {
  sm: 'min-h-control-sm px-padding-control-sm',
  md: 'min-h-control-md px-padding-control-md',
  lg: 'min-h-control-lg px-padding-control-lg',
} as const

export { fieldBase, fieldSizes }
