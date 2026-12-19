import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Code, codeVariants } from './code'

describe('Code', () => {
  it('renders code with data-slot code, children, className, native props, and ref', () => {
    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Code ref={ref} id="x" className="text-muted-foreground">
        minis
      </Code>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('CODE')
    expect(el).toHaveAttribute('data-slot', 'code')
    expect(el).toHaveTextContent('minis')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(codeVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
