import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import { Button } from './button'
import { IconButton } from './icon-button'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

const paginationVariants = tv({
  base: 'flex w-full min-w-0 flex-nowrap items-center gap-space-2',
})

const paginationRecipe = defineVariants({
  slots: {
    group: 'flex min-w-0 flex-1 items-center justify-center gap-space-2',
    icon: 'inline-flex items-center justify-center',
    ellipsis: 'shrink-0 px-space-1 text-muted-foreground',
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
  /** Accessible name and explicit visible label for the previous control; omitted shows the built-in chevron icon. */
  previousLabel?: string
  /** Accessible name and explicit visible label for the next control; omitted shows the built-in chevron icon. */
  nextLabel?: string
  /** Replaces the visible icon/label with caller icon content while keeping the accessible name. */
  previousIcon?: ReactNode
  /** Replaces the visible icon/label with caller icon content while keeping the accessible name. */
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
  previousLabel,
  nextLabel,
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
  const previousAriaLabel = previousLabel ?? DEFAULT_LABELS.previous
  const nextAriaLabel = nextLabel ?? DEFAULT_LABELS.next
  const previousShowsIcon = previousIcon != null || previousLabel == null
  const nextShowsIcon = nextIcon != null || nextLabel == null

  return (
    <nav
      aria-label={props['aria-label'] ?? DEFAULT_LABELS.pagination}
      data-slot="pagination"
      className={paginationVariants({ className })}
      {...props}
    >
      {previousShowsIcon ? (
        <IconButton
          type="button"
          data-slot="pagination-prev"
          size="sm"
          variant="ghost"
          aria-label={previousAriaLabel}
          disabled={previousDisabled}
          onClick={() => go(current - 1)}
        >
          <span data-slot="pagination-previous-icon" aria-hidden="true" className={slots.icon()}>
            {previousIcon ?? <ChevronLeftIcon />}
          </span>
        </IconButton>
      ) : (
        <Button
          type="button"
          data-slot="pagination-prev"
          size="sm"
          variant="ghost"
          aria-label={previousAriaLabel}
          className="min-w-0 flex-1 font-weight-3 break-words"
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
              className="min-w-0 flex-1 px-0 font-weight-3"
              onClick={() => go(value)}
            >
              {value}
            </Button>
          </span>
        )
      })}
      {nextShowsIcon ? (
        <IconButton
          type="button"
          data-slot="pagination-next"
          size="sm"
          variant="ghost"
          aria-label={nextAriaLabel}
          disabled={nextDisabled}
          onClick={() => go(current + 1)}
        >
          <span data-slot="pagination-next-icon" aria-hidden="true" className={slots.icon()}>
            {nextIcon ?? <ChevronRightIcon />}
          </span>
        </IconButton>
      ) : (
        <Button
          type="button"
          data-slot="pagination-next"
          size="sm"
          variant="ghost"
          aria-label={nextAriaLabel}
          className="min-w-0 flex-1 font-weight-3 break-words"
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
