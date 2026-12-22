import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { FixedBar, fixedBarVariants } from './fixed-bar'

describe('FixedBar', () => {
  it('filled bars have the bar shadow', () => {
    const top = render(<FixedBar side="top" filled />)
    const bottom = render(<FixedBar side="bottom" filled />)
    const topClass = (top.container.firstElementChild as HTMLElement).className
    const bottomClass = (bottom.container.firstElementChild as HTMLElement).className

    expect(topClass).toContain('shadow-(--minis-shadow-bar)')
    expect(bottomClass).toContain('shadow-(--minis-shadow-bar)')

    const unfilled = render(<FixedBar filled={false} />)
    expect((unfilled.container.firstElementChild as HTMLElement).className).not.toContain('shadow-')
  })

  it('renders div with data-slot fixed-bar, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <FixedBar ref={ref} id="x" className="text-muted-foreground">
        Bar
      </FixedBar>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'fixed-bar')
    expect(el).toHaveTextContent('Bar')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(fixedBarVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('defaults to bottom, sticky, and filled', () => {
    const { container } = render(<FixedBar>Bar</FixedBar>)
    const className = (container.firstElementChild as HTMLElement).className
    expect(className).toBe(fixedBarVariants({ side: 'bottom', position: 'sticky', filled: true }))
    expect(className).toContain('sticky')
    expect(className).toContain('bottom-0')
    expect(className).toContain('pb-safe-bottom')
    expect(className).toContain('bg-bottom-bar')
  })

  it('applies top side, fixed position, and unfilled background', () => {
    const { container } = render(
      <FixedBar side="top" position="fixed" filled={false}>
        Bar
      </FixedBar>,
    )
    const className = (container.firstElementChild as HTMLElement).className
    expect(className).toBe(fixedBarVariants({ side: 'top', position: 'fixed', filled: false }))
    expect(className).toContain('fixed')
    expect(className).toContain('top-0')
    expect(className).toContain('pt-safe-top')
    expect(className).toContain('bg-transparent')
  })
})
