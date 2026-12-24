import { useCallback, useLayoutEffect, useRef, useState } from 'react'

function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value?: T
  defaultValue: T
  onChange?: (value: T) => void
}): [T, (next: T) => void] {
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const current = value !== undefined ? value : uncontrolled
  const latest = useRef({ value, onChange, uncontrolled, current })

  useLayoutEffect(() => {
    latest.current = { value, onChange, uncontrolled, current }
  })

  const setValue = useCallback((next: T) => {
    const { value: ownerValue, onChange: onValueChange, uncontrolled: stored, current: known } = latest.current
    if (ownerValue === undefined && !Object.is(next, stored)) setUncontrolled(next)
    if (!Object.is(next, known)) onValueChange?.(next)
  }, [])

  return [current, setValue]
}

export { useControllableState }
