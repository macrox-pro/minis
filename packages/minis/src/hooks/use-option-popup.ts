import type { KeyboardEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'

import {
  editableSelectOptions,
  edgeEnabledIndex,
  filterSelectOptions,
  findTypeaheadIndex,
  initialEnabledIndex,
  stepEnabledIndex,
} from '../lib/select-options'
import type { FilterOption, SelectOption } from '../lib/select-options'
import { TYPEAHEAD_RESET_MS } from '../lib/typeahead'
import { normalizeTimingMs } from '../lib/timing'

type ActiveItem = { kind: 'option'; value: string } | { kind: 'create' }

type UseOptionPopupInput = {
  listboxId: string
  options: readonly SelectOption[]
  selected: readonly string[]
  query: string
  filterOption?: FilterOption
  open: boolean
  searchable: boolean
  multiple?: boolean
  typeaheadDelay?: number
  onSelect: (option: SelectOption) => void
  onCreate?: (query: string) => void
  onEmptyBackspace?: () => void
}

/** Shared option filtering, active row and keyboard behavior for both selects. */
function useOptionPopup({
  listboxId,
  options,
  selected,
  query,
  filterOption,
  open,
  searchable,
  multiple = false,
  typeaheadDelay,
  onSelect,
  onCreate,
  onEmptyBackspace,
}: UseOptionPopupInput) {
  const canCreate = onCreate != null
  const resetDelay = normalizeTimingMs(typeaheadDelay, TYPEAHEAD_RESET_MS)
  const { visibleOptions, createQuery } = useMemo(
    () =>
      !canCreate
        ? { visibleOptions: filterSelectOptions(options, query, filterOption), createQuery: undefined }
        : editableSelectOptions(options, query, filterOption),
    [canCreate, filterOption, options, query],
  )
  const [requestedActive, setRequestedActive] = useState<ActiveItem>()
  const typeahead = useRef({ text: '', at: 0 })
  const previous = useRef({ open, query })

  useEffect(() => {
    if (previous.current.open !== open || previous.current.query !== query) {
      typeahead.current = { text: '', at: 0 }
    }
    if (open && (!previous.current.open || previous.current.query !== query)) setRequestedActive(undefined)
    previous.current = { open, query }
  }, [open, query])

  const requestedIndex =
    requestedActive?.kind === 'option'
      ? visibleOptions.findIndex((option) => option.value === requestedActive.value && !option.disabled)
      : -1
  const activeIndex = requestedIndex >= 0 ? requestedIndex : initialEnabledIndex(visibleOptions, selected)
  const activeOption = activeIndex >= 0 ? visibleOptions[activeIndex] : undefined
  const createActive = createQuery != null && (requestedActive?.kind === 'create' || activeOption == null)
  const activeId = !open
    ? undefined
    : createActive
      ? `${listboxId}-create`
      : activeOption == null
        ? undefined
        : `${listboxId}-option-${activeIndex}`

  function setActiveOption(option: SelectOption) {
    if (!option.disabled) setRequestedActive({ kind: 'option', value: option.value })
  }

  function setCreateActive() {
    if (createQuery != null) setRequestedActive({ kind: 'create' })
  }

  function moveActive(direction: 1 | -1) {
    const enabledIndices = visibleOptions.flatMap((option, index) => (option.disabled ? [] : [index]))
    if (enabledIndices.length === 0) {
      if (createQuery != null) setRequestedActive({ kind: 'create' })
      return
    }

    if (createActive) {
      if (direction === 1) setRequestedActive({ kind: 'option', value: visibleOptions[enabledIndices[0]!]!.value })
      else setRequestedActive({ kind: 'option', value: visibleOptions[enabledIndices.at(-1)!]!.value })
      return
    }

    if (activeOption == null) {
      const index = direction === 1 ? enabledIndices[0]! : enabledIndices.at(-1)!
      setRequestedActive({ kind: 'option', value: visibleOptions[index]!.value })
      return
    }

    const nextIndex =
      direction === 1
        ? enabledIndices.find((index) => index > activeIndex)
        : enabledIndices.toReversed().find((index) => index < activeIndex)
    if (nextIndex != null) {
      setRequestedActive({ kind: 'option', value: visibleOptions[nextIndex]!.value })
    } else if (createQuery != null) {
      setRequestedActive({ kind: 'create' })
    } else {
      const wrapped = stepEnabledIndex(visibleOptions, activeIndex, direction)
      if (wrapped >= 0) setRequestedActive({ kind: 'option', value: visibleOptions[wrapped]!.value })
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>, target: 'input' | 'listbox') {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const { key } = event

    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      moveActive(key === 'ArrowDown' ? 1 : -1)
      return
    }
    if (target === 'listbox' && !searchable && (key === 'Home' || key === 'End')) {
      event.preventDefault()
      const index = edgeEnabledIndex(visibleOptions, key === 'Home')
      if (index >= 0) setRequestedActive({ kind: 'option', value: visibleOptions[index]!.value })
      return
    }
    if (key === 'Enter' || (target === 'listbox' && !searchable && key === ' ')) {
      event.preventDefault()
      if (createActive && createQuery != null) onCreate?.(createQuery)
      else if (activeOption != null) onSelect(activeOption)
      return
    }
    if (key === 'Backspace' && multiple && query === '' && onEmptyBackspace != null) {
      const input = event.currentTarget instanceof HTMLInputElement ? event.currentTarget : undefined
      if (input == null || input.selectionStart === 0) {
        event.preventDefault()
        onEmptyBackspace()
      }
      return
    }
    if (target === 'listbox' && !searchable && key.length === 1 && key !== ' ') {
      const now = Date.now()
      const state = typeahead.current
      const text = resetDelay === 0 || now - state.at > resetDelay ? key : state.text + key
      typeahead.current = { text, at: now }
      let index = findTypeaheadIndex(visibleOptions, text, activeIndex)
      if (index < 0 && text.length > 1) {
        typeahead.current = { text: key, at: now }
        index = findTypeaheadIndex(visibleOptions, key, activeIndex)
      }
      if (index >= 0) {
        event.preventDefault()
        setRequestedActive({ kind: 'option', value: visibleOptions[index]!.value })
      }
    }
  }

  return {
    visibleOptions,
    createQuery,
    activeIndex,
    activeOption,
    activeId,
    createActive,
    setActiveOption,
    setCreateActive,
    onKeyDown,
  }
}

export { useOptionPopup }
