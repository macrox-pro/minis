import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Snackbar, snackbarVariants } from './snackbar'

describe('Snackbar', () => {
  it('renders div with data-slot snackbar, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Snackbar ref={ref} id="x" className="text-muted-foreground">
        Saved
      </Snackbar>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'snackbar')
    expect(el).toHaveTextContent('Saved')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(snackbarVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
