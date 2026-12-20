import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Field, fieldVariants } from './field'
import { Input } from './input'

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

  it('associates the label with the control and exposes an error', () => {
    const { getByLabelText, getByRole } = render(
      <Field label="Email" description="Work address" error="Required">
        <Input />
      </Field>,
    )
    const input = getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(getByRole('textbox')).toBe(input)
  })
})
