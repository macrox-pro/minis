import { fireEvent, render } from '@testing-library/react'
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
    const el = container.querySelector('textarea') as HTMLTextAreaElement
    expect(el.tagName).toBe('TEXTAREA')
    expect(el).toHaveAttribute('data-slot', 'textarea')
    expect(el).toHaveTextContent('Notes')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(textareaVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('applies typography tokens on the control and mounts no Typography slot', () => {
    const { container } = render(<Textarea>Notes</Textarea>)
    const el = container.querySelector('textarea') as HTMLElement
    expect(el.className).toContain('text-size-body')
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
  it('retains focus and uncontrolled edits across decoration changes', () => {
    const control = (after?: string) => <Textarea after={after}></Textarea>
    const { container, rerender } = render(control())
    const node = container.querySelector('textarea')!
    node.focus()
    fireEvent.change(node, { target: { value: 'B' } })
    rerender(control('More'))
    expect(node).toHaveFocus()
    rerender(control())
    expect(node).toHaveFocus()
    expect(node).toHaveValue('B')
  })
})
