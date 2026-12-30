import { render, within } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { NavBar } from './nav-bar'
import { Subheadline } from './subheadline'

describe('NavBar', () => {
  it('forwards ref and native attributes and keeps safe-area insets for sticky and fixed positions', () => {
    const ref = createRef<HTMLDivElement>()
    const view = render(
      <NavBar ref={ref} id="page-bar" role="banner" aria-label="Page bar" data-testid="page-bar" title="Title" />,
    )
    const root = view.getByTestId('page-bar')

    expect(root.tagName).toBe('DIV')
    expect(root).toHaveAttribute('data-slot', 'nav-bar')
    expect(root).not.toHaveAttribute('data-slot', 'fixed-bar')
    expect(root).toHaveAttribute('role', 'banner')
    expect(root).toHaveAttribute('aria-label', 'Page bar')
    expect(root).toHaveAttribute('id', 'page-bar')
    expect(ref.current).toBe(root)
    expect(root).toHaveClass('sticky', 'pt-safe-top', 'pl-safe-left', 'pr-safe-right')

    const fixedView = render(<NavBar position="fixed" filled={false} title="Fixed" />)
    const fixedRoot = fixedView.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    expect(fixedRoot).toHaveClass('fixed', 'pt-safe-top')
    expect(fixedRoot).not.toHaveClass('sticky', 'bg-header')
  })

  it('renders caller slots in order without generating a back control', () => {
    const view = render(
      <NavBar
        leading={<span data-testid="lead">Lead</span>}
        title={<Subheadline weight="2">Heading</Subheadline>}
        actions={<button type="button">Action</button>}
      />,
    )
    const row = view.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    expect(Array.from(row.children).map((child) => child.getAttribute('data-slot'))).toEqual([
      'nav-bar-leading',
      'nav-bar-title',
      'nav-bar-actions',
    ])
    const leading = row.querySelector('[data-slot="nav-bar-leading"]') as HTMLElement
    const title = row.querySelector('[data-slot="nav-bar-title"]') as HTMLElement
    const actions = row.querySelector('[data-slot="nav-bar-actions"]') as HTMLElement
    expect(within(leading).getByTestId('lead')).toBeInTheDocument()
    expect(within(title).getByRole('heading', { name: 'Heading' })).toBeInTheDocument()
    expect(within(actions).getByRole('button', { name: 'Action' })).toBeInTheDocument()
    expect(view.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()

    const onlyTitle = render(<NavBar title="Only title" />)
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-leading"]')).toBeNull()
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-actions"]')).toBeNull()
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-title"]')).toHaveTextContent('Only title')

    const leadingOnly = render(
      <NavBar
        leading={
          <button type="button" aria-label="Back">
            App back
          </button>
        }
      />,
    )
    expect(within(leadingOnly.container).getByRole('button', { name: 'Back' })).toBeInTheDocument()
    expect(leadingOnly.container.querySelector('[data-slot="nav-bar-title"]')).toBeNull()

    const falsyTitle = render(<NavBar title={0} />)
    expect(falsyTitle.container.querySelector('[data-slot="nav-bar-title"]')).toHaveTextContent('0')
  })
})
