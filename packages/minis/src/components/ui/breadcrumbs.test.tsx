import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Breadcrumbs, breadcrumbsVariants } from './breadcrumbs'

describe('Breadcrumbs', () => {
  it('renders nav with data-slot breadcrumbs, className, native props, and ref', () => {
    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Breadcrumbs ref={ref} id="x" className="text-muted-foreground">
        Home
      </Breadcrumbs>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('NAV')
    expect(el).toHaveAttribute('data-slot', 'breadcrumbs')
    expect(el).toHaveTextContent('Home')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(breadcrumbsVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('renders items and marks the current page', () => {
    const { getByRole, getByText } = render(
      <Breadcrumbs items={[{ label: 'Home', href: '#home' }, { label: 'Catalog' }]} />,
    )
    expect(getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home')
    expect(getByText('Catalog')).toHaveAttribute('aria-current', 'page')
  })

  it('collapses a long trail and can change the divider', () => {
    const { getByText, queryByText, container } = render(
      <Breadcrumbs
        divider="chevron"
        maxItems={4}
        items={[
          { label: 'Home', href: '#home' },
          { label: 'Docs', href: '#docs' },
          { label: 'Guides', href: '#guides' },
          { label: 'Catalog', href: '#catalog' },
          { label: 'Button' },
        ]}
      />,
    )
    expect(getByText('Home')).toBeInTheDocument()
    expect(queryByText('Docs')).toBeNull()
    expect(getByText('Button')).toHaveAttribute('aria-current', 'page')
    expect(container.querySelector('[data-slot="breadcrumbs-separator"]')).toHaveTextContent('›')
  })
})
