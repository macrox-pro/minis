import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Cell, cellVariants } from './cell'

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
    expect(ref.current).toBe(el)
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
})
