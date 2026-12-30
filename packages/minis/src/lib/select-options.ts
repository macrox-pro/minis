import type { ReactNode } from 'react'

/** One option of the custom `Select` and `MultiSelect` families. */
type SelectOption = {
  value: string
  label: string
  icon?: ReactNode
  description?: string
  /** Marks a caller-provided option as removable in editable Select or MultiSelect Manage options. */
  custom?: boolean
  disabled?: boolean
}

type FilterOption = (option: SelectOption, query: string) => boolean

function defaultFilterOption(option: SelectOption, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase()
  if (needle === '') return true
  return option.label.toLocaleLowerCase().includes(needle)
}

/**
 * Filters options for the popup query. An empty query keeps the full list and
 * bypasses a caller predicate; otherwise `filterOption` replaces the default
 * case-insensitive label substring match.
 */
function filterSelectOptions(
  options: readonly SelectOption[],
  query: string,
  filterOption?: FilterOption,
): SelectOption[] {
  if (query.trim() === '') return [...options]
  const predicate = filterOption ?? defaultFilterOption
  return options.filter((option) => predicate(option, query))
}

/** Finds an exact value match first, then a trimmed case-insensitive label match. */
function findSelectOptionMatch(
  options: readonly SelectOption[],
  value: string,
  label = value,
): SelectOption | undefined {
  return (
    options.find((option) => option.value === value) ??
    options.find((option) => option.label.trim().toLocaleLowerCase() === label.trim().toLocaleLowerCase())
  )
}

/** Validates a runtime `createOption` result before it reaches any callback. */
function normalizeCreatedSelectOption(value: unknown): SelectOption {
  if (
    value == null ||
    typeof value !== 'object' ||
    !('value' in value) ||
    !('label' in value) ||
    typeof value.value !== 'string' ||
    value.value.length === 0 ||
    typeof value.label !== 'string' ||
    value.label.length === 0 ||
    'disabled' in value
  ) {
    throw new TypeError(
      'createOption must return a SelectOption without disabled and with non-empty value and label strings',
    )
  }
  return { ...value, custom: true } as SelectOption
}

/** Keeps query collisions visible even when a caller filter would hide them. */
function editableSelectOptions(
  options: readonly SelectOption[],
  query: string,
  filterOption?: FilterOption,
): { visibleOptions: SelectOption[]; createQuery?: string } {
  const trimmed = query.trim()
  const match = trimmed === '' ? undefined : findSelectOptionMatch(options, trimmed)
  const visibleOptions = filterSelectOptions(options, query, filterOption)
  if (match && !visibleOptions.some((option) => option.value === match.value)) visibleOptions.push(match)
  return {
    visibleOptions,
    createQuery: trimmed !== '' && match == null ? trimmed : undefined,
  }
}

/** First option carrying the value; duplicate values keep the first one. */
function findSelectOption(options: readonly SelectOption[], value: string): SelectOption | undefined {
  return options.find((option) => option.value === value)
}

/** Removes every option carrying the value. */
function removeSelectOption(options: readonly SelectOption[], value: string): SelectOption[] {
  return options.filter((option) => option.value !== value)
}

/** Drops duplicate values while preserving the first occurrence order. */
function uniqueSelectValues(values: readonly string[]): string[] {
  const seen = new Set<string>()
  const next: string[] = []
  for (const value of values) {
    if (seen.has(value)) continue
    seen.add(value)
    next.push(value)
  }
  return next
}

/** Removes a value from a multi-selection, preserving the remaining order. */
function removeSelectValue(values: readonly string[], value: string): string[] {
  return values.filter((item) => item !== value)
}

/**
 * Next enabled option index moving by `step` with wrap-around. Returns `-1`
 * when no enabled option exists.
 */
function stepEnabledIndex(options: readonly SelectOption[], from: number, step: 1 | -1): number {
  const count = options.length
  if (count === 0) return -1
  for (let offset = 1; offset <= count; offset += 1) {
    const index = (((from + step * offset) % count) + count) % count
    if (!options[index]?.disabled) return index
  }
  return -1
}

/** First (`fromStart`) or last enabled option index, or `-1`. */
function edgeEnabledIndex(options: readonly SelectOption[], fromStart: boolean): number {
  if (fromStart) return options.findIndex((option) => !option.disabled)
  for (let index = options.length - 1; index >= 0; index -= 1) {
    if (!options[index]?.disabled) return index
  }
  return -1
}

/** Preferred active option: selected enabled option, else first enabled option. */
function initialEnabledIndex(options: readonly SelectOption[], selected: readonly string[]): number {
  if (selected.length > 0) {
    const selectedSet = new Set(selected)
    const index = options.findIndex((option) => !option.disabled && selectedSet.has(option.value))
    if (index >= 0) return index
  }
  return options.findIndex((option) => !option.disabled)
}

/**
 * Typeahead match: moves forward from `from` with wrap-around to the first
 * enabled option whose label starts with the query (case-insensitive).
 */
function findTypeaheadIndex(options: readonly SelectOption[], query: string, from: number): number {
  const needle = query.toLocaleLowerCase()
  if (needle === '') return -1
  const count = options.length
  for (let offset = 1; offset <= count; offset += 1) {
    const index = (((from + offset) % count) + count) % count
    const option = options[index]
    if (option && !option.disabled && option.label.toLocaleLowerCase().startsWith(needle)) return index
  }
  return -1
}

export {
  edgeEnabledIndex,
  filterSelectOptions,
  findSelectOption,
  findSelectOptionMatch,
  editableSelectOptions,
  normalizeCreatedSelectOption,
  findTypeaheadIndex,
  initialEnabledIndex,
  removeSelectOption,
  removeSelectValue,
  stepEnabledIndex,
  uniqueSelectValues,
}
export type { FilterOption, SelectOption }
