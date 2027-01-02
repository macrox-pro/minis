import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import { Button } from './button'
import { IconButton } from './icon-button'

const paginationVariants = tv({
  base: 'flex w-full min-w-0 flex-wrap items-center gap-space-2',
})

const paginationRecipe = defineVariants({
  slots: {
    group: 'inline-flex shrink-0 items-center gap-space-2',
    icon: 'inline-flex items-center justify-center',
    ellipsis: 'px-space-1 text-muted-foreground',
  },
})

const paginationSlotVariants = tv(paginationRecipe)

/**
 * A page navigator with previous, next, ellipsis, and current page state.
 */
type PaginationProps = Omit<ComponentProps<'nav'>, 'children' | 'defaultValue' | 'onChange'> & {
  pageCount: number
  page?: number
  defaultPage?: number
  siblingCount?: number
  onPageChange?: (page: number) => void
  previousLabel?: string
  nextLabel?: string
  /** Replaces the visible Previous label with caller icon content while keeping the accessible name. */
  previousIcon?: ReactNode
  /** Replaces the visible Next label with caller icon content while keeping the accessible name. */
  nextIcon?: ReactNode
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
  previousIcon,
  nextIcon,
  className,
  ...props
}: PaginationProps) {
  const [stored, setCurrent] = useControllableState({
    value: page,
    defaultValue: defaultPage,
    onChange: onPageChange,
  })
  const count = Number.isSafeInteger(pageCount) ? Math.max(0, pageCount) : 0
  // The page stays inside the current `pageCount`: shrinking the count shows
  // the nearest valid page without reporting a change.
  const current = Math.min(count, Math.max(1, Math.trunc(stored) || 1))
  const visible = count > 0 ? pageWindow(current, count, siblingCount) : []
  const slots = paginationSlotVariants()

  function go(next: number) {
    if (next !== current && next >= 1 && next <= count) setCurrent(next)
  }

  const previousDisabled = count < 1 || current <= 1
  const nextDisabled = count < 1 || current >= count

  return (
    <nav
      aria-label={props['aria-label'] ?? DEFAULT_LABELS.pagination}
      data-slot="pagination"
      className={paginationVariants({ className })}
      {...props}
    >
      {previousIcon != null ? (
        <IconButton
          type="button"
          data-slot="pagination-prev"
          size="sm"
          variant="ghost"
          aria-label={previousLabel}
          disabled={previousDisabled}
          onClick={() => go(current - 1)}
        >
          <span data-slot="pagination-previous-icon" aria-hidden="true" className={slots.icon()}>
            {previousIcon}
          </span>
        </IconButton>
      ) : (
        <Button
          type="button"
          data-slot="pagination-prev"
          size="sm"
          variant="ghost"
          aria-label={previousLabel}
          className="max-w-full min-w-control-sm font-weight-3 break-words"
          disabled={previousDisabled}
          onClick={() => go(current - 1)}
        >
          {previousLabel}
        </Button>
      )}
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
              className="min-w-control-sm shrink-0 font-weight-3"
              onClick={() => go(value)}
            >
              {value}
            </Button>
          </span>
        )
      })}
      {nextIcon != null ? (
        <IconButton
          type="button"
          data-slot="pagination-next"
          size="sm"
          variant="ghost"
          aria-label={nextLabel}
          disabled={nextDisabled}
          onClick={() => go(current + 1)}
        >
          <span data-slot="pagination-next-icon" aria-hidden="true" className={slots.icon()}>
            {nextIcon}
          </span>
        </IconButton>
      ) : (
        <Button
          type="button"
          data-slot="pagination-next"
          size="sm"
          variant="ghost"
          aria-label={nextLabel}
          className="max-w-full min-w-control-sm font-weight-3 break-words"
          disabled={nextDisabled}
          onClick={() => go(current + 1)}
        >
          {nextLabel}
        </Button>
      )}
    </nav>
  )
}

export { Pagination, paginationVariants }
export type { PaginationProps }
