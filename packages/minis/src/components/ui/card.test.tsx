import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Card, cardVariants } from './card'

describe('Card', () => {
  it('renders div with data-slot card, children as body, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Card ref={ref} id="x" className="text-muted-foreground">
        Body
      </Card>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'card')
    expect(el).toHaveTextContent('Body')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(cardVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('defaults to surface and md padding', () => {
    const { container } = render(<Card>Body</Card>)
    expect((container.firstElementChild as HTMLElement).className).toBe(
      cardVariants({ variant: 'surface', padding: 'md' }),
    )
  })

  it('renders locked slots and keeps children when body is omitted', () => {
    const { container } = render(
      <Card header="Title" media="Media" footer="Footer">
        Child
      </Card>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root.querySelector('[data-slot="card-media"]')).toHaveTextContent('Media')
    expect(root.querySelector('[data-slot="card-header"]')).toHaveTextContent('Title')
    expect(root.querySelector('[data-slot="card-body"]')).toBeNull()
    expect(root).toHaveTextContent('Child')
    expect(root.querySelector('[data-slot="card-footer"]')).toHaveTextContent('Footer')
  })

  it('prefers body over children and applies variant and padding', () => {
    const { container } = render(
      <Card variant="outlined" padding="lg" body="Body slot">
        Child
      </Card>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toBe(cardVariants({ variant: 'outlined', padding: 'lg' }))
    expect(root.querySelector('[data-slot="card-body"]')).toHaveTextContent('Body slot')
    expect(root).not.toHaveTextContent('Child')
  })

  it('renders four distinct variants', () => {
    const variants = ['surface', 'outlined', 'elevated', 'subtle'] as const
    const roots = variants.map((variant) => {
      const { container, unmount } = render(<Card variant={variant} padding="none" />)
      const className = (container.firstElementChild as HTMLElement).className
      unmount()
      return className
    })

    expect(new Set(roots).size).toBe(4)
    expect(roots[0]).toBe(cardVariants({ variant: 'surface', padding: 'none' }))
  })

  it('outlined has no fill and elevated carries the elevation shadow', () => {
    const { container: outlined } = render(<Card variant="outlined" padding="none" />)
    const outlinedRoot = outlined.firstElementChild as HTMLElement

    expect(outlinedRoot.className).toContain('bg-transparent')
    expect(outlinedRoot.className).not.toContain('bg-surface')

    const { container: elevated } = render(<Card variant="elevated" padding="none" />)
    const elevatedRoot = elevated.firstElementChild as HTMLElement

    expect(elevatedRoot.className).toContain('bg-surface')
    expect(elevatedRoot.className).toContain('shadow-(--minis-shadow-elevated)')
    expect(elevatedRoot.className).not.toContain('border')
  })
})
