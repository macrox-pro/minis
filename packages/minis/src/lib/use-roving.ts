import type { KeyboardEvent } from 'react'

interface RovingOptions {
  values: readonly string[]
  current: string | undefined
  onSelect: (value: string) => void
}

/**
 * Returns an `onKeyDown` handler that moves a single selection through a list of
 * enabled values: ArrowRight and ArrowLeft step forward and backward with wrap,
 * Home and End jump to the first and last values.
 * Any other key is left untouched for the caller.
 */
function useRoving({ values, current, onSelect }: RovingOptions) {
  return (event: KeyboardEvent<HTMLElement>, key = event.key, origin = current) => {
    if (!values.length || event.defaultPrevented) return
    let next: string | undefined
    if (key === 'Home') next = values[0]
    else if (key === 'End') next = values.at(-1)
    else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      const index = origin === undefined ? -1 : values.indexOf(origin)
      if (key === 'ArrowRight') next = values[index + 1] ?? values[0]
      else next = values[index - 1] ?? values.at(-1)
    }
    if (next === undefined || (next === origin && next === current)) return
    event.preventDefault()
    onSelect(next)
  }
}

export { useRoving }
export type { RovingOptions }
