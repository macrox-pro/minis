import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Pagination, paginationVariants } from './pagination'

describe('Pagination', () => {
  it('uses a min-height floor for page buttons', () => {
    const { getByRole } = render(<Pagination pageCount={3} page={1} />)
    const current = getByRole('button', { name: '1' })
    expect(current).toHaveClass('min-h-control-sm', 'min-w-control-sm', 'font-weight-3', 'bg-primary')
  })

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
    expect(current).toHaveClass('min-h-control-sm', 'min-w-control-sm', 'bg-primary', 'font-weight-3')
    expect(current).not.toHaveClass('size-control-sm')
    expect(previous).toHaveClass('bg-transparent', 'min-h-control-sm', 'min-w-control-sm')
    expect(next).toHaveClass('bg-transparent', 'min-h-control-sm', 'min-w-control-sm')

    fireEvent.click(next)
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(121)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it.each([NaN, Infinity, -Infinity])('uses the default window for invalid sibling count %s', (siblingCount) => {
    const { getAllByRole } = render(<Pagination pageCount={10} page={5} siblingCount={siblingCount} />)
    expect(getAllByRole('button')).toHaveLength(7)
  })

  it('renders nav with data-slot pagination, className, native props, and ref', () => {
    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Pagination ref={ref} id="x" className="text-muted-foreground">
        1
      </Pagination>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('NAV')
    expect(el).toHaveAttribute('data-slot', 'pagination')
    expect(el).toHaveTextContent('1')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(paginationVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('changes the current page', () => {
    const onPageChange = vi.fn()
    const { getByRole } = render(<Pagination pageCount={3} defaultPage={1} onPageChange={onPageChange} />)
    fireEvent.click(getByRole('button', { name: 'Next' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
    expect(getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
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
})
