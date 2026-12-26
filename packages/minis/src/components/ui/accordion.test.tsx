import { act, fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Accordion, accordionVariants } from './accordion'

const items = [
  { value: 'details', title: 'Details', content: 'Body copy' },
  { value: 'more', title: 'More', content: 'More copy' },
]

describe('Accordion', () => {
  it('keeps the panel data-slot and inert when closed', () => {
    const { container, getByRole } = render(
      <Accordion items={[{ value: 'one', title: 'One', content: 'First body' }]} defaultValue={[]} />,
    )
    const panel = container.querySelector('[data-slot="accordion-content"]') as HTMLElement

    expect(panel).toHaveAttribute('data-state', 'closed')
    expect(panel).toHaveAttribute('inert')

    fireEvent.click(getByRole('button', { name: 'One' }))
    const opened = container.querySelector('[data-slot="accordion-content"]') as HTMLElement
    expect(opened).toHaveAttribute('data-state', 'open')
    expect(opened).not.toHaveAttribute('inert')
    expect(opened).toHaveAttribute('role', 'region')
    expect(opened.textContent).toContain('First body')
  })

  it('renders div with data-slot accordion, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Accordion ref={ref} id="x" className="text-muted-foreground">
        Accordion
      </Accordion>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'accordion')
    expect(el).toHaveTextContent('Accordion')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(accordionVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('expands and collapses an item from the trigger', () => {
    const onValueChange = vi.fn()
    const { getByRole, queryByText } = render(<Accordion items={items} onValueChange={onValueChange} />)
    expect(queryByText('Body copy')?.closest('[data-slot="accordion-content"]')).toHaveAttribute('data-state', 'closed')
    fireEvent.click(getByRole('button', { name: 'Details' }))
    expect(getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'true')
    expect(queryByText('Body copy')?.closest('[data-slot="accordion-content"]')).toHaveAttribute('data-state', 'open')
    expect(onValueChange).toHaveBeenCalledWith('details')
    fireEvent.click(getByRole('button', { name: 'Details' }))
    expect(queryByText('Body copy')?.closest('[data-slot="accordion-content"]')).toHaveAttribute('data-state', 'closed')
    expect(queryByText('Body copy')?.closest('.min-h-0')).toHaveClass('min-h-0')
    expect(queryByText('Body copy')).toHaveAttribute('data-slot', 'subheadline')
  })

  it('renders an item icon', () => {
    const { getByRole } = render(
      <Accordion items={[{ value: 'details', title: 'Details', icon: 'Info', content: 'Body copy' }]} />,
    )
    expect(getByRole('button', { name: /Details/ }).querySelector('[data-slot="accordion-icon"]')).toHaveTextContent(
      'Info',
    )
  })

  it('keeps panel labels valid for item values containing spaces', () => {
    const { getByRole } = render(
      <Accordion
        items={[{ value: 'account settings', title: 'Account', content: 'Body' }]}
        defaultValue="account settings"
      />,
    )
    expect(getByRole('button')).toHaveAttribute('aria-controls', getByRole('region', { name: 'Account' }).id)
  })

  it('keeps other expanded items open and preserves their order in multiple mode', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(
      <Accordion
        type="multiple"
        items={[
          { value: 'b', title: 'Two', content: 'B' },
          { value: 'a', title: 'One', content: 'A' },
        ]}
        defaultValue={['a']}
        onValueChange={onValueChange}
      />,
    )
    fireEvent.click(getByRole('button', { name: 'Two' }))
    expect(getByRole('region', { name: 'One' })).toBeVisible()
    fireEvent.click(getByRole('button', { name: 'One' }))
    expect(onValueChange.mock.calls).toEqual([[['a', 'b']], [['b']]])
  })

  it('ignores activation keys on a disabled trigger', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(
      <Accordion
        items={[{ value: 'a', title: 'One', content: 'Body', disabled: true }]}
        onValueChange={onValueChange}
      />,
    )
    fireEvent.keyDown(getByRole('button'), { key: 'Enter' })
    expect(onValueChange).not.toHaveBeenCalled()
  })
  it('preserves batched expansions in multiple mode', () => {
    const { getByText, getAllByRole } = render(<Accordion items={items} type="multiple" />)
    act(() => {
      getByText('Details').click()
      getByText('More').click()
    })
    expect(getAllByRole('button', { expanded: true })).toHaveLength(2)
  })
  it('reserves the empty string for closing a single accordion', () => {
    const change = vi.fn()
    const { getByRole, rerender } = render(<Accordion value="details" items={items} onValueChange={change} />)
    fireEvent.click(getByRole('button', { expanded: true }))
    expect(change).toHaveBeenCalledWith('')
    rerender(<Accordion items={items} value="" />)
    expect(getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'false')
  })
})
