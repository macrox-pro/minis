import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Prose, proseVariants } from './prose'

describe('Prose', () => {
  it('renders div with data-slot prose, children, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Prose ref={ref} id="x" className="text-muted-foreground">
        Article
      </Prose>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'prose')
    expect(el).toHaveTextContent('Article')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(proseVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
