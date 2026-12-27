import { act, fireEvent, render } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Accordion, accordionVariants } from './accordion'

const items = [
  { value: 'details', title: 'Details', content: 'Body copy' },
  { value: 'more', title: 'More', content: 'More copy' },
]

function Counter() {
  const [count, setCount] = useState(0)
  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      {count}
    </button>
  )
}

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

  it('maps omitted, custom, cleared, and null data-slot onto one stable root', () => {
    const ref = createRef<HTMLDivElement>()
    const className = 'text-muted-foreground'
    const custom = { 'data-slot': 'root' }
    const cleared = { 'data-slot': undefined }
    const nulled = { 'data-slot': null }
    const { container, getByRole, rerender } = render(
      <Accordion ref={ref} className={className}>
        <Counter />
      </Accordion>,
    )
    const el = container.firstElementChild as HTMLDivElement
    const counter = getByRole('button')

    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'accordion')
    expect(el.className).toBe(accordionVariants({ className }))
    fireEvent.click(counter)
    expect(counter).toHaveTextContent('1')

    rerender(
      <Accordion ref={ref} className={className} {...custom}>
        <Counter />
      </Accordion>,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el).toHaveAttribute('data-slot', 'root')
    expect(el.className).toBe(accordionVariants({ className }))

    rerender(
      <Accordion ref={ref} className={className} {...cleared}>
        <Counter />
      </Accordion>,
    )
    expect(container.firstElementChild).toBe(el)
    expect(ref.current).toBe(el)
    expect(el).not.toHaveAttribute('data-slot')
    expect(el.className).toBe(accordionVariants({ className }))
    expect(getByRole('button')).toBe(counter)
    expect(counter).toHaveTextContent('1')

    rerender(
      <Accordion ref={ref} className={className} {...nulled}>
        <Counter />
      </Accordion>,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el).not.toHaveAttribute('data-slot')

    rerender(
      <Accordion ref={ref} className={className}>
        <Counter />
      </Accordion>,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el).toHaveAttribute('data-slot', 'accordion')
    expect(counter).toHaveTextContent('1')
    fireEvent.click(counter)
    expect(counter).toHaveTextContent('2')
  })

  it('keeps accordionVariants parity for conflicting caller overrides across rerenders', () => {
    const ref = createRef<HTMLDivElement>()
    const { container, rerender } = render(<Accordion ref={ref}>Body</Accordion>)
    const el = container.firstElementChild as HTMLDivElement

    expect(el.className).toBe(accordionVariants())
    expect(el).toHaveClass('rounded-surface', 'border', 'border-border', 'bg-surface')

    rerender(
      <Accordion ref={ref} className="border-0">
        Body
      </Accordion>,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el.className).toBe(accordionVariants({ className: 'border-0' }))
    expect(el).toHaveClass('border-0', 'border-border')
    expect(el).not.toHaveClass('border')

    rerender(
      <Accordion ref={ref} className="border-transparent">
        Body
      </Accordion>,
    )
    expect(el.className).toBe(accordionVariants({ className: 'border-transparent' }))
    expect(el).toHaveClass('border', 'border-transparent')
    expect(el).not.toHaveClass('border-border')

    rerender(
      <Accordion ref={ref} className="bg-secondary">
        Body
      </Accordion>,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el.className).toBe(accordionVariants({ className: 'bg-secondary' }))
    expect(el).toHaveClass('bg-secondary')
    expect(el).not.toHaveClass('bg-surface')

    rerender(
      <Accordion ref={ref} className="rounded-none">
        Body
      </Accordion>,
    )
    expect(el.className).toBe(accordionVariants({ className: 'rounded-none' }))
    expect(el).toHaveClass('rounded-none')
    expect(el).not.toHaveClass('rounded-surface')

    rerender(<Accordion ref={ref}>Body</Accordion>)
    expect(container.firstElementChild).toBe(el)
    expect(ref.current).toBe(el)
    expect(el.className).toBe(accordionVariants())
    expect(el).toHaveClass('rounded-surface', 'border', 'border-border', 'bg-surface')
  })

  it('keeps focus, disclosure state, ARIA links, and root events across slot rerenders', () => {
    const ref = createRef<HTMLDivElement>()
    const onValueChange = vi.fn()
    const onRootClick = vi.fn()
    const custom = { 'data-slot': 'root' }
    const cleared = { 'data-slot': undefined }
    const { container, getByRole, rerender } = render(
      <Accordion
        ref={ref}
        items={items}
        defaultValue={['details']}
        onValueChange={onValueChange}
        onClick={onRootClick}
        {...custom}
      />,
    )
    const el = container.firstElementChild as HTMLDivElement
    const trigger = getByRole('button', { name: 'Details' })
    const region = getByRole('region', { name: 'Details' })

    expect(el).toHaveAttribute('data-slot', 'root')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', region.id)
    trigger.focus()
    expect(trigger).toHaveFocus()

    rerender(
      <Accordion
        ref={ref}
        items={items}
        defaultValue={['details']}
        onValueChange={onValueChange}
        onClick={onRootClick}
        {...cleared}
      />,
    )
    expect(container.firstElementChild).toBe(el)
    expect(ref.current).toBe(el)
    expect(el).not.toHaveAttribute('data-slot')
    expect(getByRole('button', { name: 'Details' })).toBe(trigger)
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(getByRole('region', { name: 'Details' })).toBe(region)

    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onValueChange).toHaveBeenCalledWith('')
    expect(onRootClick).toHaveBeenCalledTimes(1)
    expect(region).toHaveAttribute('data-state', 'closed')

    fireEvent.click(el)
    expect(onRootClick).toHaveBeenCalledTimes(2)
    expect(trigger).toHaveFocus()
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
