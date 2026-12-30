import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Steps } from './steps'
import type { StepsItem } from './steps'

const items: StepsItem[] = [
  { value: 'cart', title: 'Cart', description: 'Review the items in the order.' },
  { value: 'address', title: 'Address', description: 'Confirm where the order ships.' },
  { value: 'pay', title: 'Pay', description: 'Charge the saved card.' },
]

const longTextItems: StepsItem[] = [
  {
    value: 'cart',
    title: 'Cart review with a long stage title that wraps onto the next line in a narrow column',
    description:
      'Check quantities, gift notes, and the delivery window. This description is long enough to wrap across several lines so the stage list can show wrapping copy.',
  },
  { value: 'address', title: 'Address', description: 'Confirm where the order ships.' },
  { value: 'pay', title: 'Pay', description: 'Charge the saved card.' },
]

describe('Steps', () => {
  it('keeps closed description panels inert and aria-hidden in mode one', () => {
    const { container } = render(
      <Steps
        mode="one"
        items={[
          { value: 'one', title: 'One', description: 'First body' },
          { value: 'two', title: 'Two', description: 'Second body' },
        ]}
        defaultCurrent={0}
      />,
    )
    const panels = [...container.querySelectorAll('[data-slot="steps-description"]')] as HTMLElement[]

    expect(panels).toHaveLength(2)
    expect(panels[0]).toHaveAttribute('data-state', 'open')
    expect(panels[0]).not.toHaveAttribute('inert')
    expect(panels[1]).toHaveAttribute('data-state', 'closed')
    expect(panels[1]).toHaveAttribute('inert')
    expect(panels[1]).toHaveAttribute('aria-hidden', 'true')
  })

  it('shows every title and description in mode all without buttons', () => {
    const { getByText, queryByRole } = render(<Steps mode="all" items={items} />)
    expect(getByText('Cart')).toBeVisible()
    expect(getByText('Address')).toBeVisible()
    expect(getByText('Pay')).toBeVisible()
    expect(getByText('Review the items in the order.')).toBeVisible()
    expect(getByText('Confirm where the order ships.')).toBeVisible()
    expect(getByText('Charge the saved card.')).toBeVisible()
    expect(queryByRole('button')).toBeNull()
  })

  it('opens one description at a time in mode one and keeps later stages pressable', () => {
    const onCurrentChange = vi.fn()
    const { container, getByRole, getByText } = render(
      <Steps mode="one" items={items} onCurrentChange={onCurrentChange} />,
    )
    expect(container.querySelector('[aria-current="step"]')).toHaveTextContent('Cart')
    expect(getByRole('button', { name: 'Address' })).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(getByRole('button', { name: 'Address' }))
    expect(getByRole('button', { name: 'Address' })).toHaveAttribute('aria-expanded', 'true')
    expect(getByText('Confirm where the order ships.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(getByText('Review the items in the order.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'closed',
    )
    expect(onCurrentChange).toHaveBeenCalledWith(1)
    fireEvent.click(getByRole('button', { name: 'Pay' }))
    expect(getByText('Charge the saved card.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
  })

  it('opens only the current description in mode progress and ignores row presses', () => {
    const onCurrentChange = vi.fn()
    const { container, getByText, queryByRole, rerender } = render(
      <Steps mode="progress" current={1} items={items} onCurrentChange={onCurrentChange} />,
    )
    expect(queryByRole('button')).toBeNull()
    expect(getByText('Confirm where the order ships.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(container.querySelectorAll('[data-slot="steps-item"]')[1]).toHaveAttribute('aria-current', 'step')
    expect(container.querySelectorAll('[data-slot="steps-item"]')[0]).not.toHaveAttribute('aria-current')
    fireEvent.click(getByText('Pay'))
    expect(onCurrentChange).not.toHaveBeenCalled()
    rerender(<Steps mode="progress" current={2} items={items} onCurrentChange={onCurrentChange} />)
    expect(getByText('Charge the saved card.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(container.querySelectorAll('[data-slot="steps-item"]')[2]).toHaveAttribute('aria-current', 'step')
  })

  it('numbers markers and swaps finished markers for a check when requested', () => {
    const numbered = render(<Steps mode="progress" current={1} items={items} />)
    expect(numbered.container.querySelectorAll('[data-slot="steps-marker"]')[0]).toHaveTextContent('1')
    expect(numbered.container.querySelectorAll('[data-slot="steps-marker"]')[1]).toHaveTextContent('2')
    numbered.unmount()
    const checked = render(<Steps mode="progress" current={1} marker="check" items={items} />)
    expect(checked.container.querySelectorAll('[data-slot="steps-marker"]')[0]?.querySelector('svg')).not.toBeNull()
    expect(checked.container.querySelectorAll('[data-slot="steps-marker"]')[1]).toHaveTextContent('2')
    expect(checked.container.querySelectorAll('[data-slot="steps-marker"]')[2]).toHaveTextContent('3')
  })

  it('clamps current to the last stage and renders an empty list', () => {
    const clamped = render(<Steps mode="progress" current={9} items={items} />)
    expect(clamped.container.querySelectorAll('[data-slot="steps-item"]')[2]).toHaveAttribute('aria-current', 'step')
    clamped.unmount()
    const empty = render(<Steps items={[]} />)
    expect(empty.container.querySelector('[data-slot="steps"]')?.children).toHaveLength(0)
  })

  it('keeps a single panel ID for values with spaces', () => {
    const { getByRole } = render(
      <Steps items={[{ value: 'my account', title: 'Account', description: 'Body' }]} mode="one" />,
    )
    const controls = getByRole('button').getAttribute('aria-controls') ?? ''
    expect(controls).not.toMatch(/\s/)
    expect(document.getElementById(controls)).toHaveTextContent('Body')
  })

  it('does not reselect the last visible stage after the list shrinks', () => {
    const onCurrentChange = vi.fn()
    const { rerender, getByRole } = render(
      <Steps items={items} mode="one" defaultCurrent={2} onCurrentChange={onCurrentChange} />,
    )
    rerender(<Steps items={items.slice(0, 2)} mode="one" onCurrentChange={onCurrentChange} />)
    fireEvent.click(getByRole('button', { name: 'Address' }))
    expect(onCurrentChange).not.toHaveBeenCalled()
  })

  it.each(['all', 'one', 'progress'] as const)('anchors markers at half the first title line in %s', (mode) => {
    const { container } = render(<Steps items={longTextItems} mode={mode} current={1} marker="check" />)
    for (const rail of container.querySelectorAll('[data-slot="steps-rail"]')) {
      expect(rail).toHaveClass('before:h-[0.5lh]')
    }
    for (const marker of container.querySelectorAll('[data-slot="steps-marker"]'))
      expect(marker).toHaveClass('top-[0.5lh]', 'leading-text', '-translate-y-1/2')
    expect(container.querySelectorAll('[data-slot="steps-connector"]')).toHaveLength(longTextItems.length - 1)
  })
})
