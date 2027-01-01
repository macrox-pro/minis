import { act, renderHook } from '@testing-library/react'
import type { KeyboardEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'

import type { SelectOption } from '../lib/select-options'
import { TYPEAHEAD_RESET_MS } from '../lib/typeahead'
import { useOptionPopup } from './use-option-popup'

describe('useOptionPopup', () => {
  it('keeps filtering memoized across create callback identity changes and calls the latest callback', () => {
    const options: SelectOption[] = [
      { value: 'alpha', label: 'Alpha' },
      { value: 'beta', label: 'Beta' },
    ]
    const filterOption = vi.fn(() => true)
    const onSelect = vi.fn()
    const firstCreate = vi.fn()
    const latestCreate = vi.fn()
    const { result, rerender } = renderHook(
      ({ onCreate }) =>
        useOptionPopup({
          listboxId: 'cities',
          options,
          selected: [],
          query: 'Custom city',
          filterOption,
          open: true,
          searchable: true,
          onSelect,
          onCreate,
        }),
      { initialProps: { onCreate: firstCreate } },
    )
    const filterCallsAfterMount = filterOption.mock.calls.length
    expect(filterCallsAfterMount).toBe(options.length)

    rerender({ onCreate: latestCreate })
    expect(filterOption).toHaveBeenCalledTimes(filterCallsAfterMount)

    act(() => result.current.setCreateActive())
    const event = {
      key: 'Enter',
      defaultPrevented: false,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      preventDefault: vi.fn(),
      currentTarget: document.createElement('input'),
    } as unknown as KeyboardEvent<HTMLElement>
    act(() => result.current.onKeyDown(event, 'input'))

    expect(latestCreate).toHaveBeenCalledWith('Custom city')
    expect(firstCreate).not.toHaveBeenCalled()
  })

  it('merges typeahead keys within the shared reset window and starts over after it', () => {
    const options: SelectOption[] = [
      { value: 'alpha', label: 'Alpha' },
      { value: 'beta', label: 'Beta' },
      { value: 'banana', label: 'Banana' },
    ]
    const run = () =>
      renderHook(() =>
        useOptionPopup({
          listboxId: 'fruit',
          options,
          selected: [],
          query: '',
          open: true,
          searchable: false,
          onSelect: vi.fn(),
        }),
      )
    const key = (letter: string) =>
      ({
        key: letter,
        defaultPrevented: false,
        altKey: false,
        ctrlKey: false,
        metaKey: false,
        preventDefault: vi.fn(),
        currentTarget: document.createElement('div'),
      }) as unknown as KeyboardEvent<HTMLElement>
    const now = vi.spyOn(Date, 'now')
    try {
      const merged = run()
      now.mockReturnValue(1000)
      act(() => merged.result.current.onKeyDown(key('b'), 'listbox'))
      now.mockReturnValue(1000 + TYPEAHEAD_RESET_MS)
      act(() => merged.result.current.onKeyDown(key('a'), 'listbox'))
      expect(merged.result.current.activeOption?.value).toBe('banana')
      merged.unmount()

      const reset = run()
      now.mockReturnValue(2000)
      act(() => reset.result.current.onKeyDown(key('b'), 'listbox'))
      now.mockReturnValue(2000 + TYPEAHEAD_RESET_MS + 1)
      act(() => reset.result.current.onKeyDown(key('a'), 'listbox'))
      expect(reset.result.current.activeOption?.value).toBe('alpha')
      reset.unmount()
    } finally {
      now.mockRestore()
    }
  })
})
