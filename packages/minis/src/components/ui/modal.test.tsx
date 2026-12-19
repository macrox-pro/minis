import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Modal, modalVariants } from './modal'

describe('Modal', () => {
  it('renders div with data-slot modal, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Modal ref={ref} id="x" className="text-muted-foreground">
        Modal
      </Modal>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'modal')
    expect(el).toHaveTextContent('Modal')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(modalVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
