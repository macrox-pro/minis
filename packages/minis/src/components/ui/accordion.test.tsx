import { fireEvent, render } from '@testing-library/react'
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
})
