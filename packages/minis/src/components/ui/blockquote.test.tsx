import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Blockquote, blockquoteVariants } from './blockquote'

describe('Blockquote', () => {
  it('renders a semantic quote with cite and icon slots', () => {
    const ref = createRef<HTMLQuoteElement>()
    const { container, getByText } = render(
      <Blockquote ref={ref} id="x" className="text-muted-foreground" cite="Ada">
        Quoted text
      </Blockquote>,
    )
    const el = container.firstElementChild as HTMLQuoteElement
    expect(el.tagName).toBe('BLOCKQUOTE')
    expect(el).toHaveAttribute('data-slot', 'blockquote')
    expect(el).toHaveAttribute('cite', 'Ada')
    expect(el.className).toBe(blockquoteVariants({ className: 'text-muted-foreground' }))
    expect(getByText('Quoted text')).toBeInTheDocument()
    expect(getByText('Ada')).toBeInTheDocument()
    expect(getByText('Ada')).toHaveAttribute('data-slot', 'caption')
    expect(el.querySelector('[data-slot="blockquote-icon"]')).not.toBeNull()
    expect(ref.current).toBe(el)
  })
})
