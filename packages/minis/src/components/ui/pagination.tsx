import type { ComponentProps } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'

const paginationVariants = tv({
  base: 'flex flex-wrap items-center gap-space-2',
})

const paginationRecipe = defineVariants({
  slots: {
    group: 'inline-flex items-center gap-space-2',
    ellipsis: 'px-space-1 text-muted-foreground',
  },
})

const paginationSlotVariants = tv(paginationRecipe)

const pageButtonVariants = tv({
  base: 'inline-flex h-control-sm min-w-control-sm items-center justify-center rounded-control px-space-3 text-size-subheadline-2 leading-subheadline-2 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-disabled',
  variants: {
    current: {
      true: 'bg-primary text-primary-foreground',
      false: 'bg-transparent text-foreground hover:bg-secondary',
    },
  },
  defaultVariants: { current: false },
})

/**
 * A page navigator with previous, next, ellipsis, and current page state.
 */
type PaginationProps = Omit<ComponentProps<'nav'>, 'defaultValue' | 'onChange'> & {
  page?: number
  defaultPage?: number
  pageCount?: number
  siblingCount?: number
  onPageChange?: (page: number) => void
}

function pageWindow(current: number, count: number, siblingCount: number) {
  const radius = Number.isFinite(siblingCount) ? Math.max(0, Math.trunc(siblingCount)) : 1
  const start = Math.max(2, current - radius)
  const end = Math.min(count - 1, current + radius)
  const pages = [1]
  for (let page = start; page <= end; page += 1) pages.push(page)
  if (count > 1) pages.push(count)
  return pages
}

function Pagination({
  page,
  defaultPage = 1,
  pageCount,
  siblingCount = 1,
  onPageChange,
  className,
  children,
  ...props
}: PaginationProps) {
  const [stored, setCurrent] = useControllableState({
    value: page,
    defaultValue: defaultPage,
    onChange: onPageChange,
  })
  const count = pageCount != null && Number.isSafeInteger(pageCount) ? Math.max(0, pageCount) : 0
  // The page stays inside the current `pageCount`: shrinking the count shows
  // the nearest valid page without reporting a change.
  const current = Math.min(count, Math.max(1, Math.trunc(stored) || 1))
  const visible = count > 0 ? pageWindow(current, count, siblingCount) : []
  const slots = paginationSlotVariants()

  function go(next: number) {
    if (next !== current && next >= 1 && next <= count) setCurrent(next)
  }

  return (
    <nav aria-label="Pagination" data-slot="pagination" className={paginationVariants({ className })} {...props}>
      {pageCount != null ? (
        <>
          <button
            type="button"
            data-slot="pagination-prev"
            className={pageButtonVariants()}
            disabled={count < 1 || current <= 1}
            onClick={() => go(current - 1)}
          >
            Previous
          </button>
          {visible.map((value, index) => {
            const previous = visible[index - 1]
            const showEllipsis = previous != null && value - previous > 1
            return (
              <span key={value} className={slots.group()}>
                {showEllipsis ? (
                  <span data-slot="pagination-ellipsis" aria-hidden="true" className={slots.ellipsis()}>
                    …
                  </span>
                ) : null}
                <button
                  type="button"
                  data-slot="pagination-page"
                  aria-current={value === current ? 'page' : undefined}
                  className={pageButtonVariants({ current: value === current })}
                  onClick={() => go(value)}
                >
                  {value}
                </button>
              </span>
            )
          })}
          <button
            type="button"
            data-slot="pagination-next"
            className={pageButtonVariants()}
            disabled={count < 1 || current >= count}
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
