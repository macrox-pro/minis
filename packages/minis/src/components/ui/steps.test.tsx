import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Steps, stepsVariants } from './steps'
import type { StepsItem } from './steps'

const items: StepsItem[] = [
  { value: 'cart', title: 'Cart', description: 'Review the items in the order.' },
  { value: 'address', title: 'Address', description: 'Confirm where the order ships.' },
  { value: 'pay', title: 'Pay', description: 'Charge the saved card.' },
]

const fiveItems: StepsItem[] = [
  ...items,
  { value: 'ship', title: 'Ship', description: 'Hand the parcel to the carrier.' },
  { value: 'deliver', title: 'Deliver', description: 'Arrive at the pick-up point.' },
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
  it('keeps the panel data-slot and inert when closed', () => {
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
    expect(panels[1]).toHaveAttribute('data-state', 'closed')
    expect(panels[1]).toHaveAttribute('inert')
  })
  it('renders ol data-slot steps, item slots, ref, className, titles, and wrapping copy', () => {
    const ref = createRef<HTMLOListElement>()
    const { container } = render(
      <Steps
        ref={ref}
        className="text-muted-foreground"
        items={[
          {
            value: 'long',
            title: 'A long stage title that wraps onto another line',
            description: 'A long stage description that wraps onto another line in the text column.',
          },
        ]}
      />,
    )
    const el = container.firstElementChild as HTMLOListElement
    expect(el.tagName).toBe('OL')
    expect(el).toHaveAttribute('data-slot', 'steps')
    expect(el.className).toBe(stepsVariants().base({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
    expect(el.querySelector('[data-slot="steps-item"]')).not.toBeNull()
    expect(el.querySelector('[data-slot="steps-marker"]')).not.toBeNull()
    expect(el.querySelector('[data-slot="steps-title"]')).toHaveTextContent(
      'A long stage title that wraps onto another line',
    )
    expect(el.querySelector('[data-slot="steps-description"]')).toHaveTextContent(
      'A long stage description that wraps onto another line in the text column.',
    )
  })

  it('mounts Text, Subheadline, and accordion motion without Timeline, Accordion, Cell, or Progress', () => {
    const { container } = render(<Steps mode="one" items={items} />)
    expect(container.querySelector('[data-slot="steps-title"] [data-slot="text"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="steps-description"] [data-slot="subheadline"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="steps-description"]')).toHaveClass('minis-motion-accordion')
    expect(container.querySelector('[data-slot="timeline"]')).toBeNull()
    expect(container.querySelector('[data-slot="accordion"]')).toBeNull()
    expect(container.querySelector('[data-slot="cell"]')).toBeNull()
    expect(container.querySelector('[data-slot="progress"]')).toBeNull()
  })

  it('shows every title and every description in mode all', () => {
    const { getByText } = render(<Steps mode="all" items={items} />)
    expect(getByText('Cart')).toBeVisible()
    expect(getByText('Address')).toBeVisible()
    expect(getByText('Pay')).toBeVisible()
    expect(getByText('Review the items in the order.')).toBeVisible()
    expect(getByText('Confirm where the order ships.')).toBeVisible()
    expect(getByText('Charge the saved card.')).toBeVisible()
  })

  it('opens one description at a time in mode one and keeps later stages pressable', () => {
    const onCurrentChange = vi.fn()
    const { getByRole, getByText } = render(<Steps mode="one" items={items} onCurrentChange={onCurrentChange} />)
    expect(getByText('Cart')).toBeVisible()
    expect(getByText('Address')).toBeVisible()
    expect(getByText('Pay')).toBeVisible()
    expect(getByText('Review the items in the order.')).toBeVisible()
    expect(getByText('Confirm where the order ships.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'closed',
    )
    fireEvent.click(getByRole('button', { name: 'Address' }))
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
    expect(getByText('Cart')).toBeVisible()
    expect(getByText('Address')).toBeVisible()
    expect(getByText('Pay')).toBeVisible()
    expect(getByText('Confirm where the order ships.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(queryByRole('button')).toBeNull()
    expect(container.querySelectorAll('[data-slot="steps-marker"]')[0]).toHaveTextContent('1')
    expect(container.querySelectorAll('[data-slot="steps-item"]')[1]).toHaveAttribute('aria-current', 'step')
    fireEvent.click(getByText('Pay'))
    expect(onCurrentChange).not.toHaveBeenCalled()
    rerender(<Steps mode="progress" current={2} items={items} onCurrentChange={onCurrentChange} />)
    expect(getByText('Charge the saved card.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(container.querySelectorAll('[data-slot="steps-item"]')[2]).toHaveAttribute('aria-current', 'step')
  })

  it('shows the number on a finished marker by default and a check when marker is check', () => {
    const numbered = render(<Steps mode="progress" current={1} items={items} />)
    expect(numbered.container.querySelectorAll('[data-slot="steps-marker"]')[0]).toHaveTextContent('1')
    expect(numbered.container.querySelectorAll('[data-slot="steps-marker"]')[1]).toHaveTextContent('2')
    numbered.unmount()
    const checked = render(<Steps mode="progress" current={1} marker="check" items={items} />)
    expect(checked.container.querySelectorAll('[data-slot="steps-marker"]')[0]?.querySelector('svg')).not.toBeNull()
    expect(checked.container.querySelectorAll('[data-slot="steps-marker"]')[1]).toHaveTextContent('2')
    expect(checked.container.querySelectorAll('[data-slot="steps-marker"]')[2]).toHaveTextContent('3')
  })

  it('uses accordion motion on opening bodies and disables it under reduced motion', () => {
    const { container } = render(<Steps mode="one" items={items} />)
    const body = container.querySelector('[data-slot="steps-description"]')
    expect(body).toHaveClass('minis-motion-accordion')
    expect(body).toHaveAttribute('data-state', 'open')
    const motionCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/motion.css'), 'utf8')
    expect(motionCss).toContain('.minis-motion-accordion')
    expect(motionCss).toContain('@media (prefers-reduced-motion: reduce)')
  })

  it('sets aria-current, opens descriptions in mode one, and keeps all and progress display-only', () => {
    const one = render(<Steps mode="one" items={items} />)
    expect(one.container.querySelector('[aria-current="step"]')).toHaveTextContent('Cart')
    const closed = one.container.querySelectorAll('[data-slot="steps-description"]')[1]
    expect(closed).toHaveAttribute('aria-hidden', 'true')
    fireEvent.click(one.getByRole('button', { name: 'Address' }))
    expect(one.getByRole('button', { name: 'Address' })).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(one.getByRole('button', { name: 'Pay' }))
    expect(one.getByRole('button', { name: 'Pay' })).toHaveAttribute('aria-expanded', 'true')
    one.unmount()

    const all = render(<Steps mode="all" items={items} />)
    expect(all.queryByRole('button')).toBeNull()
    all.unmount()

    const progress = render(<Steps mode="progress" current={0} items={items} />)
    expect(progress.queryByRole('button')).toBeNull()
    expect(progress.container.querySelector('[aria-current="step"]')).not.toBeNull()
  })

  it('clamps current to the last stage and renders an empty list', () => {
    const clamped = render(<Steps mode="progress" current={9} items={items} />)
    expect(clamped.container.querySelectorAll('[data-slot="steps-item"]')[2]).toHaveAttribute('aria-current', 'step')
    clamped.unmount()
    const empty = render(<Steps items={[]} />)
    expect(empty.container.querySelector('[data-slot="steps"]')?.children).toHaveLength(0)
  })

  it('renders Storybook Default, LongText, All, One, and Marker content', () => {
    const view = render(<Steps items={items} mode="all" />)
    expect(view.getByText('Cart')).toBeVisible()
    view.rerender(<Steps items={longTextItems} mode="all" />)
    expect(view.getByText(/long stage title/)).toBeVisible()
    expect(view.getByText(/long enough to wrap/)).toBeVisible()
    view.rerender(<Steps items={fiveItems} mode="all" />)
    expect(view.getByText('Charge the saved card.')).toBeVisible()
    view.unmount()

    const one = render(<Steps items={items} mode="one" defaultCurrent={0} />)
    fireEvent.click(one.getByRole('button', { name: 'Address' }))
    expect(one.getByText('Confirm where the order ships.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(one.getByText('Charge the saved card.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'closed',
    )
    fireEvent.click(one.getByRole('button', { name: 'Pay' }))
    expect(one.getByText('Charge the saved card.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(one.getByRole('button', { name: 'Cart' }).className).not.toContain('min-h-control-lg')
    expect(one.getByText('Review the items in the order.').closest('[data-slot="steps-description"]')).toHaveAttribute(
      'data-state',
      'closed',
    )
    one.unmount()

    const progress = render(<Steps mode="progress" current={1} items={items} />)
    expect(
      progress.getByText('Confirm where the order ships.').closest('[data-slot="steps-description"]'),
    ).toHaveAttribute('data-state', 'open')
    expect(progress.container.querySelectorAll('[data-slot="steps-item"]')[0]).not.toHaveAttribute('aria-current')
    expect(progress.container.querySelectorAll('[data-slot="steps-item"]')[1]).toHaveAttribute('aria-current', 'step')
    progress.unmount()

    const marker = render(<Steps items={items} mode="progress" current={1} marker="check" />)
    expect(marker.container.querySelectorAll('[data-slot="steps-marker"]')[0]?.querySelector('svg')).not.toBeNull()
    expect(marker.container.querySelectorAll('[data-slot="steps-marker"]')[1]).toHaveTextContent('2')
    expect(marker.container.querySelectorAll('[data-slot="steps-marker"]')[2]).toHaveTextContent('3')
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
    const rails = container.querySelectorAll('[data-slot="steps-rail"]')
    expect(rails[0]).not.toHaveClass('before:bg-border')
    expect(rails[1]).toHaveClass('before:bg-border', 'before:h-[0.5lh]')
    for (const marker of container.querySelectorAll('[data-slot="steps-marker"]'))
      expect(marker).toHaveClass('top-[0.5lh]', 'leading-text', '-translate-y-1/2')
    expect(container.querySelectorAll('[data-slot="steps-connector"]')).toHaveLength(longTextItems.length - 1)
  })
})
