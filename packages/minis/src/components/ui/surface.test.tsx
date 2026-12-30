import { fireEvent, render } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Surface } from './surface'

describe('Surface', () => {
  it('forwards ref, native attributes and events to a custom element', () => {
    const ref = createRef<HTMLAnchorElement>()
    const click = vi.fn()
    const { getByRole } = render(
      <Surface Component="a" href="#docs" ref={ref} data-slot="docs-card" onClick={() => click()}>
        Docs
      </Surface>,
    )
    const link = getByRole('link', { name: 'Docs' })
    expect(link).toHaveAttribute('data-slot', 'docs-card')
    expect(ref.current).toBe(link)
    fireEvent.click(link)
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('omits data-slot for null without remounting children or losing focus and state', () => {
    const onRootClick = vi.fn()
    function Counter() {
      const [count, setCount] = useState(0)
      return (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          {count}
        </button>
      )
    }
    const view = (slot?: string | null) => (
      <Surface data-slot={slot} role="group" aria-label="Composer" onClick={onRootClick}>
        <Counter />
      </Surface>
    )
    const { container, getByRole, rerender } = render(view('composer'))
    const el = container.firstElementChild as HTMLElement
    const button = getByRole('button')
    fireEvent.click(button)
    button.focus()

    rerender(view(null))
    expect(container.firstElementChild).toBe(el)
    expect(el).not.toHaveAttribute('data-slot')
    expect(getByRole('button')).toBe(button)
    expect(button).toHaveTextContent('1')
    expect(button).toHaveFocus()

    rerender(view(undefined))
    expect(el).toHaveAttribute('data-slot', 'surface')
    expect(button).toHaveTextContent('1')
    expect(button).toHaveFocus()
  })
})
