import { fireEvent, render } from '@testing-library/react'
import { createElement } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { useSelection } from './use-selection'

const items = [{ value: 'a', disabled: true }, { value: 'b' }, { value: 'c' }]

function Probe({
  items: probeItems,
  value,
  defaultValue,
  onChange,
}: {
  items: { value: string; disabled?: boolean }[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
}) {
  const selection = useSelection({ items: probeItems, value, defaultValue, onChange })
  return createElement(
    'div',
    { 'data-slot': 'probe', onKeyDown: selection.onKeyDown },
    probeItems.map((item) =>
      createElement(
        'button',
        {
          key: item.value,
          type: 'button',
          ref: (node: HTMLButtonElement | null) => selection.register(item.value, node),
          'data-value': item.value,
          'data-selected': item.value === selection.selected || undefined,
          tabIndex: item.value === selection.tabStop ? 0 : -1,
          onClick: () => selection.setCurrent(item.value),
        },
        item.value,
      ),
    ),
  )
}

describe('useSelection', () => {
  it('selects the first enabled item when no value is given', () => {
    const onChange = vi.fn()
    const { getAllByRole } = render(createElement(Probe, { items, onChange }))
    const [a, b, c] = getAllByRole('button')

    expect(a).not.toHaveAttribute('data-selected')
    expect(b).toHaveAttribute('data-selected', 'true')
    expect(c).not.toHaveAttribute('data-selected')
    expect(a).toHaveAttribute('tabindex', '-1')
    expect(b).toHaveAttribute('tabindex', '0')
    expect(c).toHaveAttribute('tabindex', '-1')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('keeps the owner value and moves the tab stop to the first enabled item', () => {
    const onChange = vi.fn()
    const { getAllByRole } = render(createElement(Probe, { items, value: 'a', onChange }))
    const [a, b, c] = getAllByRole('button')

    expect(a).toHaveAttribute('data-selected', 'true')
    expect(b).not.toHaveAttribute('data-selected')
    expect(b).toHaveAttribute('tabindex', '0')
    expect(c).toHaveAttribute('tabindex', '-1')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('shows the first enabled item again when the selected item is removed without reporting a change', () => {
    const onChange = vi.fn()
    const two = [{ value: 'b' }, { value: 'c' }]
    const { getAllByRole, rerender } = render(createElement(Probe, { items: two, defaultValue: 'b', onChange }))
    expect(getAllByRole('button')[0]).toHaveAttribute('data-selected', 'true')

    rerender(createElement(Probe, { items: [{ value: 'c' }], defaultValue: 'b', onChange }))
    expect(getAllByRole('button')[0]).toHaveAttribute('data-value', 'c')
    expect(getAllByRole('button')[0]).toHaveAttribute('data-selected', 'true')
    expect(onChange).not.toHaveBeenCalled()

    rerender(createElement(Probe, { items: two, defaultValue: 'b', onChange }))
    expect(getAllByRole('button')[0]).toHaveAttribute('data-value', 'b')
    expect(getAllByRole('button')[0]).toHaveAttribute('data-selected', 'true')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('skips disabled values when stepping and jumping', () => {
    const choices = [{ value: 'a' }, { value: 'b', disabled: true }, { value: 'c' }, { value: 'd', disabled: true }]
    const onChange = vi.fn()
    const { getByText } = render(createElement(Probe, { items: choices, onChange }))

    fireEvent.keyDown(getByText('a'), { key: 'ArrowRight' })
    expect(getByText('c')).toHaveFocus()
    fireEvent.keyDown(getByText('c'), { key: 'Home' })
    expect(getByText('a')).toHaveFocus()
    fireEvent.keyDown(getByText('a'), { key: 'End' })
    expect(getByText('c')).toHaveFocus()
    expect(onChange.mock.calls).toEqual([['c'], ['a'], ['c']])
  })

  it('moves the selection from the tab stop when the selected item is disabled', () => {
    const onChange = vi.fn()
    const { container, getAllByRole } = render(createElement(Probe, { items, defaultValue: 'a', onChange }))
    const [, b, c] = getAllByRole('button')

    expect(b).toHaveAttribute('data-selected', 'true')

    fireEvent.keyDown(container.querySelector('[data-slot="probe"]') as HTMLElement, { key: 'ArrowRight' })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('c')
    expect(c).toHaveAttribute('data-selected', 'true')
    expect(document.activeElement).toBe(c)
  })
})
