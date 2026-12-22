import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Placeholder, placeholderVariants } from './placeholder'

describe('Placeholder', () => {
  it('renders header, description, visual, and action slots', () => {
    const ref = createRef<HTMLDivElement>()
    const { container, getByText } = render(
      <Placeholder
        ref={ref}
        id="x"
        className="text-muted-foreground"
        header="No saved items"
        description="Items you save will appear here."
        action="Browse"
      >
        Visual
      </Placeholder>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el).toHaveAttribute('data-slot', 'placeholder')
    expect(el.className).toBe(placeholderVariants({ className: 'text-muted-foreground' }))
    expect(getByText('No saved items')).toBeInTheDocument()
    expect(getByText('Items you save will appear here.')).toBeInTheDocument()
    expect(getByText('Visual')).toBeInTheDocument()
    expect(getByText('Browse')).toBeInTheDocument()
    expect(getByText('No saved items')).toHaveAttribute('data-slot', 'title')
    expect(getByText('Items you save will appear here.')).toHaveAttribute('data-slot', 'text')
    expect(ref.current).toBe(el)
  })
})
