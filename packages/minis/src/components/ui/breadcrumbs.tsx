import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'

const breadcrumbsVariants = tv({
  base: 'flex flex-wrap items-center gap-(--minis-space-2) text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)',
})

type BreadcrumbsItem = {
  label: ReactNode
  href?: string
}

/**
 * A breadcrumb trail with a separator between the caller rows.
 */
type BreadcrumbsProps = ComponentProps<'nav'> & {
  items?: BreadcrumbsItem[]
  divider?: 'slash' | 'chevron' | 'dot'
  maxItems?: number
}

const DIVIDER = {
  slash: '/',
  chevron: '›',
  dot: '·',
} as const

function Breadcrumbs({ items, divider = 'chevron', maxItems = 4, className, children, ...props }: BreadcrumbsProps) {
  const first = items?.[0]
  const collapsed =
    items != null && first != null && items.length > maxItems
      ? [first, { label: '…' }, ...items.slice(items.length - (maxItems - 2))]
      : items

  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumbs" className={breadcrumbsVariants({ className })} {...props}>
      {collapsed != null ? (
        <ol
          data-slot="breadcrumbs-list"
          className="m-0 flex list-none flex-wrap items-center gap-(--minis-space-2) p-0"
        >
          {collapsed.map((item, index) => {
            const last = index === collapsed.length - 1
            const ellipsis = item.label === '…'
            return (
              <li key={index} data-slot="breadcrumbs-item" className="flex items-center gap-(--minis-space-2)">
                {index > 0 ? (
                  <span data-slot="breadcrumbs-separator" aria-hidden="true" className="text-muted-foreground">
                    {DIVIDER[divider]}
                  </span>
                ) : null}
                {ellipsis ? (
                  <span data-slot="breadcrumbs-ellipsis" aria-hidden="true">
                    …
                  </span>
                ) : last || item.href == null ? (
                  <span
                    data-slot="breadcrumbs-page"
                    aria-current={last ? 'page' : undefined}
                    className={last ? 'text-foreground' : 'text-muted-foreground'}
                  >
                    {item.label}
                  </span>
                ) : (
                  <a data-slot="breadcrumbs-link" className="text-link hover:underline" href={item.href}>
                    {item.label}
                  </a>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        children
      )}
    </nav>
  )
}

export { Breadcrumbs, breadcrumbsVariants }
export type { BreadcrumbsItem, BreadcrumbsProps }
