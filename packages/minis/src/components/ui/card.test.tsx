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
    expect(el.className).toContain('flex')
    expect(el.className).not.toContain('overflow-hidden')
    expect(el.className).toContain('text-muted-foreground')
    expect(ref.current).toBe(el)
  })

  it('defaults to surface and md padding', () => {
    const { container } = render(<Card>Body</Card>)
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toContain('flex')
    expect(root.className).not.toContain('overflow-hidden')
    expect(root.className).toContain('text-foreground')
    const surface = root.querySelector('[data-slot="surface"]') as HTMLElement
    expect(surface).not.toBeNull()
    expect(surface.className).toContain('bg-surface')
    expect(surface.className).toContain('rounded-surface')
    expect(surface.className).toContain('overflow-hidden')
    expect(surface.className).toContain('p-space-4')
    for (const token of cardVariants({ padding: 'md' }).split(' ')) {
      expect(surface.className).toContain(token)
    }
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
    expect(root.querySelector('[data-slot="surface"]')).not.toBeNull()
  })

  it('prefers body over children and applies variant and padding', () => {
    const { container } = render(
      <Card variant="outlined" padding="lg" body="Body slot">
        Child
      </Card>,
    )
    const root = container.firstElementChild as HTMLElement
    const surface = root.querySelector('[data-slot="surface"]') as HTMLElement
    expect(surface.className).toContain('p-space-5')
    expect(surface.className).toContain('bg-transparent')
    expect(surface.className).toContain('border-border')
    expect(root.querySelector('[data-slot="card-body"]')).toHaveTextContent('Body slot')
    expect(root).not.toHaveTextContent('Child')
  })

  it('renders four distinct variants', () => {
    const variants = ['surface', 'outlined', 'elevated', 'subtle'] as const
    const looks = variants.map((variant) => {
      const { container, unmount } = render(<Card variant={variant} padding="none" />)
      const surface = container.querySelector('[data-slot="surface"]') as HTMLElement
      const className = surface.className
      unmount()
      return className
    })

    expect(new Set(looks).size).toBe(4)
    expect(looks[0]).toContain('bg-surface')
    expect(looks[0]).toContain('border-border')
    expect(looks[0]).toContain('p-0')
  })

  it('outlined has no fill and elevated carries the elevation shadow', () => {
    const { container: outlined } = render(<Card variant="outlined" padding="none" />)
    const outlinedSurface = outlined.querySelector('[data-slot="surface"]') as HTMLElement

    expect(outlinedSurface.className).toContain('bg-transparent')
    expect(outlinedSurface.className).not.toContain('bg-surface')

    const { container: elevated } = render(<Card variant="elevated" padding="none" />)
    const elevatedSurface = elevated.querySelector('[data-slot="surface"]') as HTMLElement

    expect(elevatedSurface.className).toContain('bg-surface')
    expect(elevatedSurface.className).toContain('shadow-elevated')
    expect(elevatedSurface.className).not.toContain('border')
  })
})
