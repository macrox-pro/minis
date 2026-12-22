import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Textarea, textareaVariants } from './textarea'

describe('Textarea', () => {
  it('renders textarea with data-slot textarea, className, native props, and ref', () => {
    const ref = createRef<HTMLTextAreaElement>()
    const { container } = render(
      <Textarea ref={ref} id="x" className="text-muted-foreground">
        Notes
      </Textarea>,
    )
    const el = container.firstElementChild as HTMLTextAreaElement
    expect(el.tagName).toBe('TEXTAREA')
    expect(el).toHaveAttribute('data-slot', 'textarea')
    expect(el).toHaveTextContent('Notes')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(textareaVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Textarea>Notes</Textarea>)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })

  it('renders before and after and keeps the native ref on the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>()
    const { container, getByLabelText } = render(
      <Textarea ref={ref} aria-label="Notes" before="Edit" after="More">
        Notes
      </Textarea>,
    )
    expect(container.querySelector('[data-slot="textarea-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="textarea-before"]')).toHaveTextContent('Edit')
    expect(container.querySelector('[data-slot="textarea-after"]')).toHaveTextContent('More')
    expect(ref.current).toBe(getByLabelText('Notes'))
  })
})
