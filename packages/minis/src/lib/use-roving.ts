import type { KeyboardEvent } from 'react'

interface RovingOptions {
  values: readonly string[]
  current: string
  onSelect: (value: string) => void
  isDisabled?: (value: string) => boolean
}

/**
 * Returns an `onKeyDown` handler that moves a single selection through a list of
 * string values: ArrowRight and ArrowLeft step forward and backward with wrap,
 * Home and End jump to the first and last enabled value, and disabled values are
 * skipped. Any other key is left untouched for the caller.
 */
function useRoving({ values, current, onSelect, isDisabled }: RovingOptions) {
  return (event: KeyboardEvent<HTMLElement>) => {
    const enabled = values.filter((value) => !isDisabled?.(value))
    const index = enabled.indexOf(current)
    let next: string | undefined
    if (index < 0) {
      // `current` is not among the enabled values (disabled or removed): step
      // from the enabled ends so a hidden selection stays keyboard reachable.
      if (event.key === 'ArrowRight') next = enabled[0]
      if (event.key === 'ArrowLeft') next = enabled[enabled.length - 1]
    } else {
      if (event.key === 'ArrowRight') next = enabled[(index + 1) % enabled.length]
      if (event.key === 'ArrowLeft') next = enabled[(index - 1 + enabled.length) % enabled.length]
    }
    if (event.key === 'Home') next = enabled[0]
    if (event.key === 'End') next = enabled[enabled.length - 1]
    if (next === undefined || next === current) return
    event.preventDefault()
    onSelect(next)
  }
}

export { useRoving }
export type { RovingOptions }
