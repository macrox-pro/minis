import { useCallback, useLayoutEffect, useRef, useState } from 'react'

function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value?: T
  defaultValue: T
  onChange?: (value: T) => void
}): [T, (next: T | ((previous: T) => T)) => void] {
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : uncontrolled
  const latest = useRef({ controlled, onChange, value: current })

  useLayoutEffect(() => {
    latest.current = { controlled, onChange, value: current }
  })

  const setValue = useCallback((update: T | ((previous: T) => T)) => {
    const state = latest.current
    const next = typeof update === 'function' ? (update as (previous: T) => T)(state.value) : update
    if (Object.is(next, state.value)) return
    if (!state.controlled) {
      // A second edit in the same batch must see the pending value.
      state.value = next
      setUncontrolled(next)
    }
    state.onChange?.(next)
  }, [])

  return [current, setValue]
}

export { useControllableState }
