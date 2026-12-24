import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Breadcrumbs, BreadcrumbsSeparator, breadcrumbsVariants } from './breadcrumbs'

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

  it('renders each separator variant glyph', () => {
    const slash = render(<BreadcrumbsSeparator divider="slash" />)
    expect(slash.container.firstElementChild).toHaveTextContent('/')
    slash.unmount()

    const chevron = render(<BreadcrumbsSeparator />)
    expect(chevron.container.firstElementChild).toHaveTextContent('›')
    chevron.unmount()

    const dot = render(<BreadcrumbsSeparator divider="dot" />)
    const el = dot.container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'breadcrumbs-separator')
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveTextContent('·')
  })

  it('lets separator children replace the divider glyph', () => {
    const { container } = render(<BreadcrumbsSeparator divider="dot">/</BreadcrumbsSeparator>)
    expect(container.firstElementChild).toHaveTextContent('/')
    expect(container.firstElementChild).not.toHaveTextContent('·')
  })

  it('replaces the default separator wrapper with a custom separator node', () => {
    const { container } = render(
      <Breadcrumbs
        items={[{ label: 'Home', href: '#home' }, { label: 'Catalog' }]}
        separator={<span data-testid="custom-separator">×</span>}
      />,
    )
    const custom = container.querySelector('[data-testid="custom-separator"]') as HTMLElement
    expect(custom).toHaveTextContent('×')
    expect(custom.closest('[data-slot="breadcrumbs-separator"]')).toBeNull()
    expect(container.querySelector('[data-slot="breadcrumbs-separator"]')).toBeNull()
  })

  it('renders a caller item labeled … as a normal page row', () => {
    const { getByRole, container } = render(
      <Breadcrumbs items={[{ label: 'Home', href: '#home' }, { label: '…', href: '#a' }, { label: 'Catalog' }]} />,
    )
    const labeled = getByRole('link', { name: '…' })
    expect(labeled).toHaveAttribute('href', '#a')
    expect(labeled).toHaveAttribute('data-slot', 'breadcrumbs-link')
    expect(container.querySelector('[data-slot="breadcrumbs-ellipsis"]')).toBeNull()
  })

  it('renders the collapsed ellipsis from the index, not as a list item', () => {
    const { container } = render(
      <Breadcrumbs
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
    const ellipsis = container.querySelector('[data-slot="breadcrumbs-ellipsis"]') as HTMLElement
    expect(ellipsis).not.toBeNull()
    expect(ellipsis.tagName).toBe('SPAN')
    expect(ellipsis.closest('li')).toHaveAttribute('data-slot', 'breadcrumbs-item')
    expect(container.querySelectorAll('[data-slot="breadcrumbs-item"]')).toHaveLength(3)
    expect(
      container.querySelector('[data-slot="breadcrumbs-ellipsis"]')?.closest('[data-slot="breadcrumbs-item"]'),
    ).toHaveTextContent('Catalog')
  })

  it('applies the current variant classes on the current page and muted classes otherwise', () => {
    const { getByText } = render(<Breadcrumbs items={[{ label: 'Home' }, { label: 'Docs' }, { label: 'Catalog' }]} />)
    expect(getByText('Home').className).toContain('text-muted-foreground')
    expect(getByText('Docs').className).toContain('text-muted-foreground')
    expect(getByText('Catalog').className).toContain('text-foreground')
    expect(getByText('Catalog')).toHaveAttribute('aria-current', 'page')
  })

  it('keeps the current page when maxItems is below three', () => {
    const trail = [1, 2, 3, 4, 5].map((page) => ({ label: `P${page}`, href: `/p${page}` }))
    const { container } = render(<Breadcrumbs items={trail} maxItems={2} />)

    const links = [...container.querySelectorAll('[data-slot="breadcrumbs-link"]')]
    expect(links.map((link) => link.textContent)).toEqual(['P1'])
    const pages = [...container.querySelectorAll('[data-slot="breadcrumbs-page"]')]
    expect(pages.map((page) => page.textContent)).toEqual(['P5'])
    expect(container.querySelector('[aria-current="page"]')).toHaveTextContent('P5')
    expect(container.querySelector('[data-slot="breadcrumbs-ellipsis"]')).not.toBeNull()
  })
})
