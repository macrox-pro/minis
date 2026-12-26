import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Link, linkVariants } from './link'

describe('Link', () => {
  it('renders a with data-slot link, className, native props, and ref', () => {
    const ref = createRef<HTMLAnchorElement>()
    const { container } = render(
      <Link href="#docs" target="_blank" rel="noreferrer" ref={ref} id="x" className="text-muted-foreground">
        Docs
      </Link>,
    )
    const el = container.firstElementChild as HTMLAnchorElement
    expect(el.tagName).toBe('A')
    expect(el).toHaveAttribute('target', '_blank')
    expect(el).toHaveAttribute('rel', 'noreferrer')
    expect(el).toHaveAttribute('data-slot', 'link')
    expect(el).toHaveTextContent('Docs')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(linkVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('renders before and after slots', () => {
    const { container } = render(
      <Link href="#docs" before="Doc" after="Out">
        Docs
      </Link>,
    )
    expect(container.querySelector('[data-slot="link-before"]')).toHaveTextContent('Doc')
    expect(container.querySelector('[data-slot="link-after"]')).toHaveTextContent('Out')
  })
})
