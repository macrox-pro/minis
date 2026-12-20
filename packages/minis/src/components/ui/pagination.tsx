import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'

const paginationVariants = tv({
  base: 'flex items-center gap-(--minis-gap-control-sm)',
})

const pageButtonVariants = tv({
  base: 'inline-flex h-control-sm min-w-control-sm items-center justify-center rounded-control px-(--minis-padding-control-sm) text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2) focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    current: {
      true: 'bg-primary text-primary-foreground',
      false: 'bg-secondary text-foreground',
    },
  },
  defaultVariants: { current: false },
})

type PaginationProps = Omit<ComponentProps<'nav'>, 'defaultValue' | 'onChange'> & {
  page?: number
  defaultPage?: number
  pageCount?: number
  onPageChange?: (page: number) => void
}

function Pagination({
  page,
  defaultPage = 1,
  pageCount,
  onPageChange,
  className,
  children,
  ...props
}: PaginationProps) {
  const [current, setCurrent] = useControllableState({
    value: page,
    defaultValue: defaultPage,
    onChange: onPageChange,
  })
  const count = pageCount ?? 0

  function go(next: number) {
    if (count < 1) return
    setCurrent(Math.min(count, Math.max(1, next)))
  }

  return (
    <nav aria-label="Pagination" data-slot="pagination" className={paginationVariants({ className })} {...props}>
      {pageCount != null ? (
        <>
          <button
            type="button"
            data-slot="pagination-prev"
            className={pageButtonVariants()}
            disabled={current <= 1}
            onClick={() => go(current - 1)}
          >
            Previous
          </button>
          {Array.from({ length: count }, (_, index) => {
            const value = index + 1
            return (
              <button
                key={value}
                type="button"
                data-slot="pagination-page"
                aria-current={value === current ? 'page' : undefined}
                className={pageButtonVariants({ current: value === current })}
                onClick={() => go(value)}
              >
                {value}
              </button>
            )
          })}
          <button
            type="button"
            data-slot="pagination-next"
            className={pageButtonVariants()}
            disabled={current >= count}
            onClick={() => go(current + 1)}
          >
            Next
          </button>
        </>
      ) : (
        children
      )}
    </nav>
  )
}

export { Pagination, paginationVariants }
export type { PaginationProps }
