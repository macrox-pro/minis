import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Field, fieldVariants } from './field'

describe('Field', () => {
  it('renders div with data-slot field, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Field ref={ref} id="x" className="text-muted-foreground">
        Email
      </Field>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'field')
    expect(el).toHaveTextContent('Email')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(fieldVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
