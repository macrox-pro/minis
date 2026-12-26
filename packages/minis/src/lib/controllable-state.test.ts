import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useControllableState } from './controllable-state'

describe('useControllableState', () => {
  it('reports a change once when the next value differs', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useControllableState({ defaultValue: 'a', onChange }))

    act(() => result.current[1]('b'))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('b')
    expect(result.current[0]).toBe('b')
  })

  it('does not report a change when the next value equals the current one', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useControllableState({ defaultValue: 'a', onChange }))

    act(() => result.current[1]('a'))

    expect(onChange).not.toHaveBeenCalled()
  })

  it('keeps the controlled value and reports changes through the owner', () => {
    const onChange = vi.fn()
    const { result, rerender } = renderHook(
      ({ value }: { value?: string }) => useControllableState({ value, defaultValue: 'a', onChange }),
      {
        initialProps: { value: 'x' as string | undefined },
      },
    )

    act(() => result.current[1]('y'))

    expect(onChange).toHaveBeenCalledWith('y')
    expect(result.current[0]).toBe('x')

    rerender({ value: 'y' })
    expect(result.current[0]).toBe('y')
  })

  it('does not report a change for an equal value in controlled mode', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useControllableState({ value: 'x', defaultValue: 'a', onChange }))

    act(() => result.current[1]('x'))

    expect(onChange).not.toHaveBeenCalled()
  })

  it('keeps one setter identity across renders and reports through the latest callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { result, rerender } = renderHook(
      ({ onChange }: { onChange?: (value: string) => void }) => useControllableState({ defaultValue: 'a', onChange }),
      { initialProps: { onChange: first as ((value: string) => void) | undefined } },
    )

    const setter = result.current[1]
    rerender({ onChange: second })

    expect(result.current[1]).toBe(setter)

    act(() => result.current[1]('b'))

    expect(second).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledWith('b')
    expect(first).not.toHaveBeenCalled()
    expect(result.current[0]).toBe('b')
  })

  it('applies batched edits in order and skips only consecutive duplicates', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useControllableState({ defaultValue: 'a', onChange }))

    act(() => {
      const setValue = result.current[1]
      setValue('b')
      setValue('b')
      setValue('a')
    })

    expect(result.current[0]).toBe('a')
    expect(onChange.mock.calls).toEqual([['b'], ['a']])
  })
})
