import { fireEvent, render } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Surface, surfaceVariants } from './surface'

describe('Surface', () => {
  it('renders div with data-slot surface, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Surface ref={ref} id="x" className="text-muted-foreground">
        Body
      </Surface>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'surface')
    expect(el).toHaveTextContent('Body')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(surfaceVariants({ className: 'text-muted-foreground' }))
    expect(el.className).toContain('rounded-surface')
    expect(el.className).not.toContain('overflow-hidden')
    expect(ref.current).toBe(el)
  })

  it('defaults to the surface variant', () => {
    const { container } = render(<Surface>Body</Surface>)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toBe(surfaceVariants({ variant: 'surface' }))
    expect(el.className).toContain('border')
    expect(el.className).toContain('bg-surface')
  })

  it('renders four distinct variants', () => {
    const variants = ['surface', 'outlined', 'elevated', 'subtle'] as const
    const roots = variants.map((variant) => {
      const { container, unmount } = render(<Surface variant={variant} />)
      const className = (container.firstElementChild as HTMLElement).className
      unmount()
      return className
    })

    expect(new Set(roots).size).toBe(4)
    expect(roots[0]).toBe(surfaceVariants({ variant: 'surface' }))
    expect(roots[1]).toBe(surfaceVariants({ variant: 'outlined' }))
    expect(roots[2]).toBe(surfaceVariants({ variant: 'elevated' }))
    expect(roots[3]).toBe(surfaceVariants({ variant: 'subtle' }))
  })

  it('outlined has no fill and elevated carries the elevation shadow', () => {
    const { container: outlined } = render(<Surface variant="outlined" />)
    const outlinedRoot = outlined.firstElementChild as HTMLElement

    expect(outlinedRoot.className).toContain('bg-transparent')
    expect(outlinedRoot.className).not.toContain('bg-surface')

    const { container: elevated } = render(<Surface variant="elevated" />)
    const elevatedRoot = elevated.firstElementChild as HTMLElement

    expect(elevatedRoot.className).toContain('bg-surface')
    expect(elevatedRoot.className).toContain('shadow-elevated')
    expect(elevatedRoot.className).not.toContain('border')
  })

  it('subtle fills with the secondary color and drops the visible border', () => {
    const { container } = render(<Surface variant="subtle" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('bg-secondary')
    expect(el.className).toContain('border-transparent')
  })
  it('supports native element props, refs and a custom slot', () => {
    const ref = createRef<HTMLAnchorElement>()
    const click = vi.fn()
    const { getByRole } = render(
      <Surface
        Component="a"
        href="#docs"
        ref={ref}
        data-slot="docs-card"
        variant="outlined"
        onClick={(event) => click(event.currentTarget.href)}
      >
        Docs
      </Surface>,
    )
    const link = getByRole('link', { name: 'Docs' })
    expect(link).toHaveAttribute('href', '#docs')
    expect(link).toHaveAttribute('data-slot', 'docs-card')
    expect(link).toHaveClass('bg-transparent')
    expect(ref.current).toBe(link)
    fireEvent.click(link)
    expect(click).toHaveBeenCalledWith(expect.stringMatching(/#docs$/))
  })

  it('defaults omitted and explicit undefined data-slot to surface', () => {
    const { container, rerender } = render(<Surface>Body</Surface>)
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('data-slot', 'surface')

    rerender(<Surface data-slot={undefined}>Body</Surface>)
    expect(container.firstElementChild).toBe(el)
    expect(el).toHaveAttribute('data-slot', 'surface')
  })

  it('omits data-slot for null while preserving the native node, ref, props, events, focus, and descendant state', () => {
    const ref = createRef<HTMLDivElement>()
    const onRootClick = vi.fn()
    function Counter() {
      const [count, setCount] = useState(0)
      return (
        <button type="button" onClick={() => setCount((value) => value + 1)}>
          {count}
        </button>
      )
    }
    const surface = (slot?: string | null) => (
      <Surface ref={ref} data-slot={slot} role="group" aria-label="Composer" onClick={onRootClick}>
        <Counter />
      </Surface>
    )
    const { container, getByRole, rerender } = render(surface('composer'))
    const el = container.firstElementChild as HTMLDivElement
    const className = el.className
    const button = getByRole('button')

    expect(el).toHaveAttribute('data-slot', 'composer')
    fireEvent.click(button)
    expect(button).toHaveTextContent('1')
    expect(onRootClick).toHaveBeenCalledTimes(1)
    button.focus()
    expect(button).toHaveFocus()

    rerender(surface(null))

    expect(container.firstElementChild).toBe(el)
    expect(ref.current).toBe(el)
    expect(el).not.toHaveAttribute('data-slot')
    expect(el).toHaveAttribute('role', 'group')
    expect(el).toHaveAccessibleName('Composer')
    expect(el.className).toBe(className)
    expect(getByRole('button')).toBe(button)
    expect(button).toHaveTextContent('1')
    expect(button).toHaveFocus()
    fireEvent.click(button)
    expect(button).toHaveTextContent('2')
    expect(onRootClick).toHaveBeenCalledTimes(2)

    rerender(surface('composer'))
    expect(container.firstElementChild).toBe(el)
    expect(el).toHaveAttribute('data-slot', 'composer')

    rerender(surface(undefined))
    expect(container.firstElementChild).toBe(el)
    expect(el).toHaveAttribute('data-slot', 'surface')
    expect(button).toHaveTextContent('2')
    expect(button).toHaveFocus()

    rerender(
      <Surface ref={ref} role="group" aria-label="Composer" onClick={onRootClick}>
        <Counter />
      </Surface>,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el).toHaveAttribute('data-slot', 'surface')
    expect(button).toHaveTextContent('2')
    expect(button).toHaveFocus()
  })

  it('omits data-slot for null on a caller-chosen element', () => {
    const { container } = render(<Surface Component="section" data-slot={null} />)
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('SECTION')
    expect(el).not.toHaveAttribute('data-slot')
  })
})
