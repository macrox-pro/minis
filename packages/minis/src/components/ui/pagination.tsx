import type { ComponentProps } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import { Button } from './button'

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

/**
 * A page navigator with previous, next, ellipsis, and current page state.
 */
type PaginationProps = Omit<ComponentProps<'nav'>, 'defaultValue' | 'onChange'> & {
  page?: number
  defaultPage?: number
  pageCount?: number
  siblingCount?: number
  onPageChange?: (page: number) => void
  previousLabel?: string
  nextLabel?: string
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
  previousLabel = DEFAULT_LABELS.previous,
  nextLabel = DEFAULT_LABELS.next,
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
    <nav
      aria-label={props['aria-label'] ?? DEFAULT_LABELS.pagination}
      data-slot="pagination"
      className={paginationVariants({ className })}
      {...props}
    >
      {pageCount != null ? (
        <>
          <Button
            type="button"
            data-slot="pagination-prev"
            size="sm"
            variant="ghost"
            className="min-w-control-sm font-weight-3"
            disabled={count < 1 || current <= 1}
            onClick={() => go(current - 1)}
          >
            {previousLabel}
          </Button>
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
                <Button
                  type="button"
                  data-slot="pagination-page"
                  aria-current={value === current ? 'page' : undefined}
                  size="sm"
                  variant={value === current ? 'primary' : 'ghost'}
                  className="min-w-control-sm font-weight-3"
                  onClick={() => go(value)}
                >
                  {value}
                </Button>
              </span>
            )
          })}
          <Button
            type="button"
            data-slot="pagination-next"
            size="sm"
            variant="ghost"
            className="min-w-control-sm font-weight-3"
            disabled={count < 1 || current >= count}
            onClick={() => go(current + 1)}
          >
            {nextLabel}
          </Button>
        </>
      ) : (
        children
      )}
    </nav>
  )
}

export { Pagination, paginationVariants }
export type { PaginationProps }
