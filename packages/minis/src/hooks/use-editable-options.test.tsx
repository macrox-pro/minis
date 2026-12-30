import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { SelectOption } from '../lib/select-options'
import { useEditableOptions } from './use-editable-options'

describe('useEditableOptions', () => {
  it('recreates a removed local value with the newest option', () => {
    const { result } = renderHook(() => useEditableOptions({ options: [] }))
    const alpha: SelectOption = { value: 'id', label: 'Alpha', custom: true }
    const beta: SelectOption = { value: 'id', label: 'Beta', icon: 'beta icon', description: 'Latest', custom: true }

    act(() => result.current.addOption(alpha))
    expect(result.current.availableOptions).toEqual([alpha])

    act(() => result.current.removeOption('id'))
    expect(result.current.availableOptions).toEqual([])

    act(() => result.current.addOption(beta))
    expect(result.current.availableOptions).toEqual([beta])
  })

  it('replaces an existing local entry with the same value without duplicates', () => {
    const { result } = renderHook(() => useEditableOptions({ options: [] }))
    const first: SelectOption = { value: 'id', label: 'First', custom: true }
    const replacement: SelectOption = { value: 'id', label: 'Replacement', description: 'New fields', custom: true }

    act(() => {
      result.current.addOption(first)
      result.current.addOption(replacement)
    })

    expect(result.current.availableOptions).toEqual([replacement])
  })

  it('does not tombstone a local-only removal and later shows an external option with that value', () => {
    const local: SelectOption = { value: 'id', label: 'Local', custom: true }
    const external: SelectOption = { value: 'id', label: 'External' }
    const { result, rerender } = renderHook(({ options }) => useEditableOptions({ options }), {
      initialProps: { options: [] as SelectOption[] },
    })

    act(() => result.current.addOption(local))
    act(() => result.current.removeOption('id'))
    expect(result.current.availableOptions).toEqual([])

    rerender({ options: [external] })
    expect(result.current.availableOptions).toEqual([external])
  })

  it('keeps removed external values hidden across option prop identity changes', () => {
    const external: SelectOption = { value: 'id', label: 'External' }
    const { result, rerender } = renderHook(({ options }) => useEditableOptions({ options }), {
      initialProps: { options: [external] },
    })

    act(() => result.current.removeOption('id'))
    expect(result.current.availableOptions).toEqual([])

    rerender({ options: [{ ...external }] })
    expect(result.current.availableOptions).toEqual([])
  })

  it('shows a local replacement over a removed external option and keeps the external hidden after replacement removal', () => {
    const external: SelectOption = { value: 'id', label: 'External' }
    const replacement: SelectOption = { value: 'id', label: 'New local value', custom: true }
    const { result, rerender } = renderHook(({ options }) => useEditableOptions({ options }), {
      initialProps: { options: [external] },
    })

    act(() => result.current.removeOption('id'))
    act(() => result.current.addOption(replacement))
    expect(result.current.availableOptions).toEqual([replacement])

    rerender({ options: [{ ...external }] })
    expect(result.current.availableOptions).toEqual([replacement])

    act(() => result.current.removeOption('id'))
    expect(result.current.availableOptions).toEqual([])
  })

  it('lets a later external collision win over a local addition that was not removed', () => {
    const local: SelectOption = { value: 'id', label: 'Local', custom: true }
    const external: SelectOption = { value: 'id', label: 'External' }
    const { result, rerender } = renderHook(({ options }) => useEditableOptions({ options }), {
      initialProps: { options: [] as SelectOption[] },
    })

    act(() => result.current.addOption(local))
    rerender({ options: [external] })
    expect(result.current.availableOptions).toEqual([external])
  })

  it('reports each controlled change once without optimistic local updates', () => {
    const external: SelectOption = { value: 'external', label: 'External' }
    const local: SelectOption = { value: 'local', label: 'Local', custom: true }
    const onOptionsChange = vi.fn()
    const { result } = renderHook(() => useEditableOptions({ options: [external], onOptionsChange }))

    act(() => result.current.addOption(local))
    expect(onOptionsChange).toHaveBeenCalledTimes(1)
    expect(onOptionsChange).toHaveBeenLastCalledWith([external, local])
    expect(result.current.availableOptions).toEqual([external])

    act(() => result.current.removeOption('external'))
    expect(onOptionsChange).toHaveBeenCalledTimes(2)
    expect(onOptionsChange).toHaveBeenLastCalledWith([])
    expect(result.current.availableOptions).toEqual([external])
  })

  it('keeps repeated local create/delete state bounded and allows future external values', () => {
    const removedValues = Array.from({ length: 96 }, (_, index) => ({
      value: `local-${index}`,
      label: `Local ${index}`,
    }))
    const { result, rerender } = renderHook(({ options }) => useEditableOptions({ options }), {
      initialProps: { options: [] as SelectOption[] },
    })

    act(() => {
      for (const option of removedValues) {
        result.current.addOption(option)
        result.current.removeOption(option.value)
      }
    })
    expect(result.current.availableOptions).toEqual([])

    rerender({ options: removedValues })
    expect(result.current.availableOptions).toEqual(removedValues)
  })
})
