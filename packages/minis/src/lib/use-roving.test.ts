import type { KeyboardEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { useRoving } from './use-roving'

function keyOf(key: string): KeyboardEvent<HTMLElement> {
  return { key, preventDefault: vi.fn() } as unknown as KeyboardEvent<HTMLElement>
}

describe('useRoving', () => {
  it('steps forward with wrap on ArrowRight and backward on ArrowLeft', () => {
    const onSelect = vi.fn()
    const fromA = useRoving({ values: ['a', 'b', 'c'], current: 'a', onSelect })
    const fromB = useRoving({ values: ['a', 'b', 'c'], current: 'b', onSelect })
    const fromC = useRoving({ values: ['a', 'b', 'c'], current: 'c', onSelect })

    fromB(keyOf('ArrowRight'))
    expect(onSelect).toHaveBeenLastCalledWith('c')
    fromC(keyOf('ArrowRight'))
    expect(onSelect).toHaveBeenLastCalledWith('a')

    fromC(keyOf('ArrowLeft'))
    expect(onSelect).toHaveBeenLastCalledWith('b')
    fromB(keyOf('ArrowLeft'))
    expect(onSelect).toHaveBeenLastCalledWith('a')
    fromA(keyOf('ArrowLeft'))
    expect(onSelect).toHaveBeenLastCalledWith('c')
  })

  it('jumps to the first enabled value on Home and the last on End', () => {
    const onSelect = vi.fn()
    const handler = useRoving({ values: ['a', 'b', 'c'], current: 'b', onSelect })

    handler(keyOf('Home'))
    expect(onSelect).toHaveBeenLastCalledWith('a')
    handler(keyOf('End'))
    expect(onSelect).toHaveBeenLastCalledWith('c')
  })

  it('skips disabled values when stepping and jumping', () => {
    const onSelect = vi.fn()
    const handler = useRoving({
      values: ['a', 'b', 'c', 'd'],
      current: 'a',
      onSelect,
      isDisabled: (value) => value === 'b',
    })

    handler(keyOf('ArrowRight'))
    expect(onSelect).toHaveBeenLastCalledWith('c')

    const endHandler = useRoving({
      values: ['a', 'b', 'c'],
      current: 'a',
      onSelect,
      isDisabled: (value) => value === 'c',
    })
    endHandler(keyOf('End'))
    expect(onSelect).toHaveBeenLastCalledWith('b')
  })

  it('ignores other keys and does not preventDefault for an unhandled key or a no-op move', () => {
    const onSelect = vi.fn()
    const preventDefault = vi.fn()
    const handler = useRoving({ values: ['a', 'b'], current: 'a', onSelect })

    handler(keyOf('Enter'))
    expect(onSelect).not.toHaveBeenCalled()

    handler({ key: 'ArrowRight', preventDefault } as unknown as KeyboardEvent<HTMLElement>)
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenLastCalledWith('b')

    const single = useRoving({ values: ['a'], current: 'a', onSelect })
    single(keyOf('ArrowRight'))
    single(keyOf('Home'))
    single(keyOf('End'))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('selects the first enabled value when current is not in the list', () => {
    const onSelect = vi.fn()
    const handler = useRoving({ values: ['a', 'b', 'c'], current: 'z', onSelect })

    handler(keyOf('ArrowRight'))

    expect(onSelect).toHaveBeenLastCalledWith('a')
  })

  it('selects the last enabled value on ArrowLeft when current is not in the list', () => {
    const onSelect = vi.fn()
    const handler = useRoving({ values: ['a', 'b', 'c'], current: 'z', onSelect })

    handler(keyOf('ArrowLeft'))

    expect(onSelect).toHaveBeenLastCalledWith('c')
  })
})
