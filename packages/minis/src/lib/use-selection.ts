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
  selected: string | undefined
  /** The value that owns the single keyboard tab stop; the first enabled value whenever `selected` is not enabled. */
  tabStop: string | undefined
  /** Records the focusable element of a value for arrow-key focus moves. */
  register: (value: string, node: HTMLElement | null) => void
  /** The shared roving handler; call it after the caller's own `onKeyDown`. */
  onKeyDown: (event: KeyboardEvent<HTMLElement>, key?: string, origin?: string) => void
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
  const enabled: string[] = []
  for (const item of items) {
    if (!item.disabled) enabled.push(item.value)
  }

  const [stored, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue: defaultValue ?? enabled[0],
    onChange: (next) => {
      if (next !== undefined) onChange?.(next)
    },
  })
  const tabStop = stored !== undefined && enabled.includes(stored) ? stored : enabled[0]
  const selected = value ?? tabStop
  const nodes = useRef(new Map<string, HTMLElement>())
  const register = useCallback((itemValue: string, node: HTMLElement | null) => {
    if (node == null) nodes.current.delete(itemValue)
    else nodes.current.set(itemValue, node)
  }, [])
  function select(next: string) {
    if (next !== selected) setCurrent(next)
  }
  const roving = useRoving({
    values: enabled,
    current: tabStop,
    onSelect: (next) => {
      select(next)
      nodes.current.get(next)?.focus()
    },
  })

  return { selected, tabStop, register, onKeyDown: roving, setCurrent: select }
}

export { useSelection }
export type { SelectionItem, SelectionOptions, SelectionResult }
