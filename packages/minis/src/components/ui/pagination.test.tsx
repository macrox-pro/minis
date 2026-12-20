import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Pagination, paginationVariants } from './pagination'

describe('Pagination', () => {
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
})
