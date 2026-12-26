import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { ButtonGroup, buttonGroupVariants } from './button-group'

describe('ButtonGroup', () => {
  it('renders div with data-slot button-group, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <ButtonGroup ref={ref} id="x" className="text-muted-foreground">
        Actions
      </ButtonGroup>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'button-group')
    expect(el).toHaveAttribute('role', 'group')
    expect(el).toHaveTextContent('Actions')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(buttonGroupVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('attaches buttons and stretches when asked', () => {
    const { container } = render(
      <ButtonGroup stretched orientation="vertical">
        One
      </ButtonGroup>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toBe(buttonGroupVariants({ stretched: true, orientation: 'vertical' }))
    expect(el.className).toContain('w-full')
    expect(el.className).toContain('flex-col')
  })
  it('switches joined corners when orientation changes', () => {
    const { getByRole, rerender } = render(<ButtonGroup />)
    expect(getByRole('group')).toHaveClass('[&>*:first-child]:rounded-l-control', '[&>*:last-child]:rounded-r-control')
    rerender(<ButtonGroup orientation="vertical" />)
    expect(getByRole('group')).toHaveClass('[&>*:first-child]:rounded-t-control', '[&>*:last-child]:rounded-b-control')
  })
})
