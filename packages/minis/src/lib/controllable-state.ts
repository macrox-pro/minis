import { useCallback, useState } from 'react'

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

  const setValue = useCallback(
    (next: T) => {
      if (value === undefined && !Object.is(next, uncontrolled)) setUncontrolled(next)
      if (!Object.is(next, current)) onChange?.(next)
    },
    [current, onChange, uncontrolled, value],
  )

  return [current, setValue]
}

export { useControllableState }
