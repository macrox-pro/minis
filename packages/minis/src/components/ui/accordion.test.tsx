import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Accordion, accordionVariants } from './accordion'

describe('Accordion', () => {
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
})
