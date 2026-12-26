import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Cell, cellVariants } from './cell'
import { Switch } from './switch'

describe('Cell', () => {
  it('renders div with data-slot cell, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Cell ref={ref} id="x" className="text-muted-foreground">
        Cell
      </Cell>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'cell')
    expect(el).toHaveTextContent('Cell')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(cellVariants({ className: 'text-muted-foreground' }))
    expect(el.className).toContain('rounded-control')
    expect(el.className).not.toContain('border-b')
    expect(ref.current).toBe(el)
  })

  it('keeps the control radius on a selected row', () => {
    const { container } = render(<Cell selected>Inbox</Cell>)
    const el = container.firstElementChild as HTMLDivElement
    expect(el.className).toBe(cellVariants({ selected: true }))
    expect(el.className).toContain('rounded-control')
    expect(el.className).toContain('bg-secondary')
    expect(el.className).not.toContain('border-b')
  })

  it('presses a selectable row', () => {
    const onClick = vi.fn()
    const { getByRole } = render(
      <Cell subtitle="Unread" onClick={onClick} selected>
        Inbox
      </Cell>,
    )
    fireEvent.click(getByRole('button', { name: /Inbox/ }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(
      getByRole('button', { name: /Inbox/ }).querySelector('[data-slot="cell-subtitle"] [data-slot="caption"]'),
    ).toHaveTextContent('Unread')
  })

  it('ignores Enter and Space pressed on a nested control', () => {
    const onClick = vi.fn()
    const { getByLabelText } = render(
      <Cell onClick={onClick} after={<Switch aria-label="Notifications" />}>
        Inbox
      </Cell>,
    )
    const toggle = getByLabelText('Notifications')

    fireEvent.keyDown(toggle, { key: ' ' })
    fireEvent.keyDown(toggle, { key: 'Enter' })

    expect(onClick).not.toHaveBeenCalled()
  })

  it('does not press when the caller prevents the key', () => {
    const onClick = vi.fn()
    const { getByRole } = render(
      <Cell onClick={onClick} onKeyDown={(event) => event.preventDefault()}>
        Inbox
      </Cell>,
    )

    fireEvent.keyDown(getByRole('button', { name: /Inbox/ }), { key: 'Enter' })

    expect(onClick).not.toHaveBeenCalled()
  })
  it('isolates the switch label and forwarded input click from row activation', () => {
    const click = vi.fn()
    const { container, getByRole, getByText } = render(
      <Cell onClick={click} after={<Switch aria-label="Mute" />}>
        Inbox
      </Cell>,
    )
    fireEvent.click(container.querySelector('[data-slot=switch-control]')!)
    expect(getByRole('switch')).toBeChecked()
    expect(click).not.toHaveBeenCalled()
    fireEvent.click(getByText('Inbox'))
    expect(click).toHaveBeenCalledTimes(1)
  })
})
