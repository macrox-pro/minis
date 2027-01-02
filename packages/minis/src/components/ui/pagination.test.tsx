import { fireEvent, render } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Pagination } from './pagination'

describe('Pagination', () => {
  it('composes Button for page controls, keeps native button semantics, and allows multidigit growth', () => {
    const onSubmit = vi.fn()
    const onPageChange = vi.fn()
    const { getByRole } = render(
      <form onSubmit={onSubmit}>
        <Pagination pageCount={125} page={120} onPageChange={onPageChange} />
      </form>,
    )
    const current = getByRole('button', { name: '120' })
    const previous = getByRole('button', { name: 'Previous' })
    const next = getByRole('button', { name: 'Next' })

    expect(current).toHaveAttribute('data-slot', 'pagination-page')
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(current).toHaveAttribute('type', 'button')
    expect(current).toHaveClass('min-h-control-sm', 'min-w-0', 'flex-1', 'px-0')
    expect(current).not.toHaveClass('size-control-sm')
    expect(previous).toHaveClass('size-control-sm')
    expect(next).toHaveClass('size-control-sm')

    fireEvent.click(next)
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(121)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('uses built-in chevrons by default, keeps one stretching line and lets explicit labels render text', () => {
    const { container, getByRole } = render(<Pagination pageCount={12} page={6} />)
    const nav = getByRole('navigation', { name: 'Pagination' })
    const previous = getByRole('button', { name: 'Previous' })
    const next = getByRole('button', { name: 'Next' })
    const page = getByRole('button', { name: '6' })

    expect(nav).toHaveClass('w-full', 'flex-nowrap')
    expect(nav).not.toHaveClass('flex-wrap')
    expect(container.querySelector('[data-slot="pagination-previous-icon"] svg')).not.toBeNull()
    expect(container.querySelector('[data-slot="pagination-next-icon"] svg')).not.toBeNull()
    expect(previous).toHaveAttribute('data-slot', 'pagination-prev')
    expect(next).toHaveAttribute('data-slot', 'pagination-next')
    expect(previous).toHaveClass('size-control-sm', 'rounded-control', 'shrink-0')
    expect(next).toHaveClass('size-control-sm', 'rounded-control', 'shrink-0')
    expect(page).toHaveClass('flex-1', 'min-w-0')
    for (const group of container.querySelectorAll('[data-slot="pagination"] > span')) {
      expect(group).toHaveClass('flex-1', 'min-w-0')
    }

    const labeled = render(<Pagination pageCount={3} previousLabel="Earlier" nextLabel="Later" />)
    const earlier = labeled.getByRole('button', { name: 'Earlier' })
    const later = labeled.getByRole('button', { name: 'Later' })
    expect(earlier).toHaveTextContent('Earlier')
    expect(later).toHaveTextContent('Later')
    expect(earlier).toHaveClass('flex-1', 'min-w-0', 'break-words')
    expect(later).toHaveClass('flex-1', 'min-w-0', 'break-words')
    expect(labeled.container.querySelector('[data-slot="pagination-previous-icon"]')).toBeNull()
  })

  it.each([NaN, Infinity, -Infinity])('uses the default window for invalid sibling count %s', (siblingCount) => {
    const { getAllByRole } = render(<Pagination pageCount={10} page={5} siblingCount={siblingCount} />)
    expect(getAllByRole('button')).toHaveLength(7)
  })

  it('changes the current page', () => {
    const onPageChange = vi.fn()
    const { getByRole } = render(<Pagination pageCount={3} defaultPage={1} onPageChange={onPageChange} />)
    fireEvent.click(getByRole('button', { name: 'Next' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
    expect(getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
  })

  it('accepts per-pagination previous and next labels while preserving the navigation name override', () => {
    const { getByRole } = render(
      <Pagination pageCount={3} aria-label="Page links" previousLabel="Earlier" nextLabel="Later" />,
    )

    expect(getByRole('navigation', { name: 'Page links' })).toBeInTheDocument()
    expect(getByRole('button', { name: 'Earlier' })).toBeInTheDocument()
    expect(getByRole('button', { name: 'Later' })).toBeInTheDocument()
  })

  it('collapses distant pages behind an ellipsis', () => {
    const { getByRole, queryByRole, container } = render(<Pagination page={1} pageCount={12} />)
    expect(getByRole('button', { name: '1' })).toBeInTheDocument()
    expect(getByRole('button', { name: '12' })).toBeInTheDocument()
    expect(queryByRole('button', { name: '8' })).toBeNull()
    expect(container.querySelector('[data-slot="pagination-ellipsis"]')).not.toBeNull()
  })

  it('shows the nearest page when pageCount shrinks', () => {
    const onPageChange = vi.fn()
    const { container, getAllByRole, rerender } = render(
      <Pagination pageCount={10} defaultPage={9} onPageChange={onPageChange} />,
    )

    rerender(<Pagination pageCount={3} defaultPage={9} onPageChange={onPageChange} />)

    const pages = getAllByRole('button').filter((button) => button.getAttribute('data-slot') === 'pagination-page')
    expect(pages.map((button) => button.textContent)).toEqual(['1', '2', '3'])
    expect(pages[2]).toHaveAttribute('aria-current', 'page')
    expect(container.querySelector('[data-slot="pagination-prev"]')).toBeEnabled()
    expect(container.querySelector('[data-slot="pagination-next"]')).toBeDisabled()
    expect(onPageChange).not.toHaveBeenCalled()
  })

  it('disables both arrows when there are no pages', () => {
    const { container } = render(<Pagination pageCount={0} defaultPage={9} />)

    expect(container.querySelector('[data-slot="pagination-prev"]')).toBeDisabled()
    expect(container.querySelector('[data-slot="pagination-next"]')).toBeDisabled()
    expect(container.querySelectorAll('[data-slot="pagination-page"]')).toHaveLength(0)
  })

  it('does not report a change when clicking the current page after a shrink', () => {
    const onPageChange = vi.fn()
    const { getByRole, rerender } = render(<Pagination pageCount={8} defaultPage={7} onPageChange={onPageChange} />)
    rerender(<Pagination pageCount={3} onPageChange={onPageChange} />)
    fireEvent.click(getByRole('button', { name: '3' }))
    expect(onPageChange).not.toHaveBeenCalled()
    fireEvent.click(getByRole('button', { name: 'Previous' }))
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2)
  })

  it('keeps the active page visible with a negative sibling count', () => {
    const { getByRole } = render(<Pagination pageCount={8} page={4} siblingCount={-1} />)
    expect(getByRole('button', { name: '4' })).toHaveAttribute('aria-current', 'page')
  })

  it('bounds the sibling window to the available pages without duplicating endpoints', () => {
    const { container, rerender } = render(<Pagination pageCount={3} page={2} siblingCount={100_000} />)
    const pages = () => [...container.querySelectorAll('[data-slot="pagination-page"]')].map((page) => page.textContent)
    expect(pages()).toEqual(['1', '2', '3'])
    rerender(<Pagination pageCount={1} />)
    expect(pages()).toEqual(['1'])
  })

  it('bounds numeric controls and inert ellipses around the current window', () => {
    const { container } = render(<Pagination page={6} pageCount={12} siblingCount={1} />)
    expect(container.querySelectorAll('[data-slot="pagination-page"]')).toHaveLength(5)
    expect(container.querySelectorAll('[data-slot="pagination-ellipsis"]')).toHaveLength(2)
    for (const ellipsis of container.querySelectorAll('[data-slot="pagination-ellipsis"]')) {
      expect(ellipsis).toHaveAttribute('aria-hidden', 'true')
      expect(ellipsis.tagName).toBe('SPAN')
    }
  })

  it('requires pageCount and never renders children or a fallback at runtime', () => {
    const PaginationLegacy = Pagination as unknown as (props: {
      pageCount?: number
      children?: ReactNode
    }) => ReactElement
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    try {
      const { container, queryByText } = render(
        <PaginationLegacy pageCount={undefined}>
          <button type="button">Load more</button>
        </PaginationLegacy>,
      )
      expect(queryByText('Load more')).toBeNull()
      expect(container.querySelectorAll('[data-slot="pagination-page"]')).toHaveLength(0)
      expect(container.querySelector('[data-slot="pagination-prev"]')).toBeDisabled()
      expect(container.querySelector('[data-slot="pagination-next"]')).toBeDisabled()
      expect(container.querySelector('[aria-current="page"]')).toBeNull()
    } finally {
      consoleError.mockRestore()
    }
  })

  it('rejects a missing pageCount and legacy children at type level', () => {
    // @ts-expect-error pageCount is required
    const missingCount = <Pagination page={1} />
    const withChildren = (
      // @ts-expect-error children are not part of the Pagination contract
      <Pagination pageCount={2}>
        <span>Legacy</span>
      </Pagination>
    )
    expect(missingCount).toBeTruthy()
    expect(withChildren).toBeTruthy()
  })

  it('renders caller icons with preserved accessible names and decorative wrappers', () => {
    const onPageChange = vi.fn()
    const { getByRole, getByTestId } = render(
      <Pagination
        page={2}
        pageCount={3}
        onPageChange={onPageChange}
        previousLabel="Earlier"
        nextLabel="Later"
        previousIcon={<svg data-testid="prev-icon" />}
        nextIcon={<svg data-testid="next-icon" />}
      />,
    )
    const previous = getByRole('button', { name: 'Earlier' })
    const next = getByRole('button', { name: 'Later' })
    expect(previous).toHaveAttribute('data-slot', 'pagination-prev')
    expect(next).toHaveAttribute('data-slot', 'pagination-next')
    expect(previous).not.toHaveTextContent('Earlier')
    expect(next).not.toHaveTextContent('Later')
    expect(previous).toHaveClass('size-control-sm')
    const iconWrapper = getByTestId('prev-icon').parentElement
    expect(iconWrapper).toHaveAttribute('aria-hidden', 'true')
    expect(iconWrapper).toHaveAttribute('data-slot', 'pagination-previous-icon')
    fireEvent.click(next)
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3)
    fireEvent.click(previous)
    expect(onPageChange).toHaveBeenLastCalledWith(1)
  })

  it('mixes an icon direction with a visible label direction', () => {
    const { getByRole } = render(
      <Pagination page={2} pageCount={3} previousIcon={<svg aria-hidden="true" />} nextLabel="Nächste Seite" />,
    )
    expect(getByRole('button', { name: 'Previous' })).not.toHaveTextContent('Previous')
    expect(getByRole('button', { name: 'Nächste Seite' })).toHaveTextContent('Nächste Seite')
  })

  it('disables directional activation at boundaries and zero pages without reporting changes', () => {
    const onPageChange = vi.fn()
    const { getByRole, queryByRole, rerender } = render(
      <Pagination page={1} pageCount={3} onPageChange={onPageChange} />,
    )
    fireEvent.click(getByRole('button', { name: 'Previous' }))
    expect(onPageChange).not.toHaveBeenCalled()
    rerender(<Pagination page={3} pageCount={3} onPageChange={onPageChange} />)
    fireEvent.click(getByRole('button', { name: 'Next' }))
    expect(onPageChange).not.toHaveBeenCalled()

    rerender(<Pagination pageCount={0} onPageChange={onPageChange} />)
    expect(queryByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(queryByRole('button', { name: 'Next' })).toBeDisabled()
    expect(queryByRole('button', { name: '1' })).toBeNull()
  })

  it('keeps focus on a surviving page control when the window shifts', () => {
    const { getByRole } = render(<Pagination defaultPage={5} pageCount={12} />)
    const pageSix = getByRole('button', { name: '6' })
    pageSix.focus()
    expect(document.activeElement).toBe(pageSix)

    fireEvent.click(getByRole('button', { name: 'Next' }))

    const surviving = getByRole('button', { name: '6' })
    expect(surviving).toBe(pageSix)
    expect(surviving).toHaveAttribute('aria-current', 'page')
    expect(document.activeElement).toBe(pageSix)
  })

  it('exposes long directional labels without clipping their accessible names', () => {
    const { getByRole } = render(
      <Pagination
        pageCount={3}
        page={2}
        previousLabel="Vorherige Seite"
        nextLabel="Nächste Seite mit einem sehr langen Namen"
      />,
    )
    expect(getByRole('button', { name: 'Vorherige Seite' })).toHaveTextContent('Vorherige Seite')
    expect(getByRole('button', { name: 'Nächste Seite mit einem sehr langen Namen' })).toHaveTextContent(
      'Nächste Seite mit einem sehr langen Namen',
    )
  })
})
