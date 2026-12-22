import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Form, formVariants } from './form'
import { stackVariants } from './stack'

describe('Form', () => {
  it('renders a native form with data-slot form, className, native props, and ref', () => {
    const ref = createRef<HTMLFormElement>()
    const { container } = render(
      <Form ref={ref} id="x" className="max-w-md">
        Field
      </Form>,
    )
    const el = container.firstElementChild as HTMLFormElement
    expect(el.tagName).toBe('FORM')
    expect(el).toHaveAttribute('data-slot', 'form')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(formVariants({ className: 'max-w-md' }))
    expect(ref.current).toBe(el)
  })

  it('mounts a vertical Stack with gap lg and stretch and leaves width to the caller', () => {
    const { container } = render(
      <Form className="max-w-md">
        <span>Email</span>
      </Form>,
    )
    const stack = container.querySelector('[data-slot="stack"]') as HTMLElement
    expect(stack).not.toBeNull()
    expect(stack.className).toBe(stackVariants({ direction: 'column', gap: 'lg', align: 'stretch' }))
    expect((container.firstElementChild as HTMLElement).className).toContain('max-w-md')
    expect((container.firstElementChild as HTMLElement).className).not.toMatch(/(?:^|\s)w-/)
  })

  it('forwards onSubmit, action, method, and noValidate', () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const { container } = render(
      <Form action="/save" method="post" noValidate onSubmit={onSubmit}>
        <button type="submit">Submit</button>
      </Form>,
    )
    const el = container.firstElementChild as HTMLFormElement
    expect(el).toHaveAttribute('action', '/save')
    expect(el).toHaveAttribute('method', 'post')
    expect(el).toHaveAttribute('novalidate')
    fireEvent.submit(el)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})
