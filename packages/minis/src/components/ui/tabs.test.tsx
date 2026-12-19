import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Tabs, tabsVariants } from './tabs'

describe('Tabs', () => {
  it('renders div with data-slot tabs, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Tabs ref={ref} id="x" className="text-muted-foreground">
        Tabs
      </Tabs>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'tabs')
    expect(el).toHaveTextContent('Tabs')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(tabsVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
