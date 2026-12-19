import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Sheet, sheetVariants } from './sheet'

describe('Sheet', () => {
  it('renders div with data-slot sheet, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Sheet ref={ref} id="x" className="text-muted-foreground">
        Sheet
      </Sheet>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'sheet')
    expect(el).toHaveTextContent('Sheet')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(sheetVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
