import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Breadcrumbs, BreadcrumbsSeparator, breadcrumbsSeparatorVariants } from './breadcrumbs'
import type { BreadcrumbsDivider, BreadcrumbsItem, BreadcrumbsSeparatorProps } from './breadcrumbs'

describe('Breadcrumbs', () => {
  it('renders links and marks the current page', () => {
    const { getByRole, getByText } = render(
      <Breadcrumbs items={[{ label: 'Home', href: '#home' }, { label: 'Catalog' }]} />,
    )
    expect(getByRole('navigation')).toHaveAccessibleName('Breadcrumb')
    expect(getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home')
    expect(getByText('Catalog')).toHaveAttribute('aria-current', 'page')
  })

  it('collapses long trails while keeping the first link and current page', () => {
    const { getByText, queryByText, container } = render(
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
    expect(getByText('Home')).toBeInTheDocument()
    expect(queryByText('Docs')).toBeNull()
    expect(getByText('Button')).toHaveAttribute('aria-current', 'page')
    expect(container.querySelector('[data-slot="breadcrumbs-ellipsis"]')).not.toBeNull()
  })

  it('keeps the current page when maxItems is below three and accepts a custom separator', () => {
    const trail = [1, 2, 3, 4, 5].map((page) => ({ label: 'P' + page, href: '/p' + page }))
    const { container, unmount } = render(
      <Breadcrumbs maxItems={2} items={trail} separator={<span data-testid="custom-separator">x</span>} />,
    )
    expect([...container.querySelectorAll('[data-slot="breadcrumbs-link"]')].map((node) => node.textContent)).toEqual([
      'P1',
    ])
    expect(container.querySelector('[data-slot="breadcrumbs-page"]')).toHaveTextContent('P5')
    expect(container.querySelector('[data-slot="breadcrumbs-ellipsis"]')).not.toBeNull()
    expect(container.querySelectorAll('[data-testid="custom-separator"]')).toHaveLength(2)
    expect(container.querySelector('[data-slot="breadcrumbs-separator"]')).toBeNull()
    unmount()
  })

  it('exports the separator recipe and helper types for callers', () => {
    const divider: BreadcrumbsDivider = 'dot'
    const items: BreadcrumbsItem[] = [{ label: 'Home' }, { label: 'Catalog' }]
    const separatorProps: BreadcrumbsSeparatorProps = { divider }
    const { container } = render(
      <Breadcrumbs
        items={items}
        separator={<BreadcrumbsSeparator {...separatorProps} className="caller-separator" />}
      />,
    )
    const separator = container.querySelector('[data-slot="breadcrumbs-separator"]')
    expect(separator).toHaveTextContent('·')
    expect(separator).toHaveClass('caller-separator', 'text-muted-foreground')
    expect(breadcrumbsSeparatorVariants({ divider: 'slash' })).toContain('text-muted-foreground')
  })
})
