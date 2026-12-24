import type { KeyboardEvent } from 'react'
import { useCallback, useRef } from 'react'

import { useControllableState } from './controllable-state'
import { useRoving } from './use-roving'

/** The `value` and `disabled` shape shared by Tabs, Tabbar, and SegmentedControl items. */
interface SelectionItem {
  value: string
  disabled?: boolean
}

interface SelectionOptions {
  items: readonly SelectionItem[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
}

interface SelectionResult {
  /** The value that renders as selected: the owner's `value`, else the stored choice while enabled, else the first enabled value. */
  selected: string
  /** The value that owns the single keyboard tab stop; the first enabled value whenever `selected` is not enabled. */
  tabStop: string
  /** Records the focusable element of a value for arrow-key focus moves. */
  register: (value: string, node: HTMLElement | null) => void
  /** The shared roving handler; call it after the caller's own `onKeyDown`. */
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  setCurrent: (value: string) => void
}

/**
 * Shared selection state for Tabs, Tabbar, and SegmentedControl. Without
 * `value` the first enabled item is selected and a disabled or removed choice
 * falls back to the first enabled item without reporting a change; with
 * `value` the owner's choice stays selected while the keyboard tab stop moves
 * to the first enabled item. No callback fires for a derived fallback.
 */
function useSelection({ items, value, defaultValue, onChange }: SelectionOptions): SelectionResult {
  const enabled = items.filter((item) => !item.disabled).map((item) => item.value)
  const [stored, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? enabled[0] ?? '',
    onChange,
  })
  const selected = value !== undefined ? value : enabled.includes(stored) ? stored : (enabled[0] ?? '')
  const tabStop = enabled.includes(selected) ? selected : (enabled[0] ?? '')
  const nodes = useRef(new Map<string, HTMLElement>())
  const register = useCallback((itemValue: string, node: HTMLElement | null) => {
    if (node == null) nodes.current.delete(itemValue)
    else nodes.current.set(itemValue, node)
  }, [])
  const roving = useRoving({
    values: items.map((item) => item.value),
    current: tabStop,
    onSelect: (next) => {
      setCurrent(next)
      nodes.current.get(next)?.focus()
    },
    isDisabled: (next) => items.find((item) => item.value === next)?.disabled ?? false,
  })

  return { selected, tabStop, register, onKeyDown: roving, setCurrent }
}

export { useSelection }
export type { SelectionItem, SelectionOptions, SelectionResult }
