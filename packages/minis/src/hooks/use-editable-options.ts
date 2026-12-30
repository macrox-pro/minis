import { useCallback, useMemo, useState } from 'react'

import { removeSelectOption } from '../lib/select-options'
import type { SelectOption } from '../lib/select-options'

type UseEditableOptionsInput = {
  options: SelectOption[]
  onOptionsChange?: (options: SelectOption[]) => void
}

/**
 * Shared option lifecycle of editable `Select` and `MultiSelect`. With
 * `onOptionsChange`, the caller owns every next array. Without it, additions
 * and removals stay local across option prop identity changes until remount.
 */
function useEditableOptions({ options, onOptionsChange }: UseEditableOptionsInput) {
  const [removedValues, setRemovedValues] = useState<ReadonlySet<string>>(() => new Set())
  const [addedOptions, setAddedOptions] = useState<SelectOption[]>([])
  const sourceOptions = useMemo(() => {
    if (onOptionsChange != null) return options
    const externalValues = new Set(options.map((option) => option.value))
    const localByValue = new Map(addedOptions.map((option): [string, SelectOption] => [option.value, option]))
    const replacedValues = new Set<string>()
    const visibleExternalOptions = options.flatMap((option) => {
      if (!removedValues.has(option.value)) return [option]
      const localOption = localByValue.get(option.value)
      if (localOption == null || replacedValues.has(option.value)) return []
      replacedValues.add(option.value)
      return [localOption]
    })
    return [...visibleExternalOptions, ...addedOptions.filter((option) => !externalValues.has(option.value))]
  }, [addedOptions, onOptionsChange, options, removedValues])
  const availableOptions = onOptionsChange == null ? sourceOptions : options
  const removeOption = useCallback(
    (value: string) => {
      if (onOptionsChange != null) {
        onOptionsChange(removeSelectOption(options, value))
        return
      }
      setAddedOptions((previous) => {
        const next = previous.filter((option) => option.value !== value)
        return next.length === previous.length ? previous : next
      })
      if (!options.some((option) => option.value === value)) return
      setRemovedValues((previous) => {
        if (previous.has(value)) return previous
        const next = new Set(previous)
        next.add(value)
        return next
      })
    },
    [onOptionsChange, options],
  )
  const addOption = useCallback(
    (option: SelectOption) => {
      if (onOptionsChange != null) {
        onOptionsChange([...options, option])
        return
      }
      setAddedOptions((previous) => {
        const existingIndex = previous.findIndex((current) => current.value === option.value)
        if (existingIndex >= 0) {
          if (previous[existingIndex] === option) return previous
          return previous.map((current, index) => (index === existingIndex ? option : current))
        }
        return [...previous, option]
      })
    },
    [onOptionsChange, options],
  )
  return { availableOptions, addOption, removeOption }
}

export { useEditableOptions }
export type { UseEditableOptionsInput }
