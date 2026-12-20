import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'

const breadcrumbsVariants = tv({
  base: 'flex flex-wrap items-center gap-(--minis-gap-control-sm) text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)',
})

type BreadcrumbsItem = {
  label: ReactNode
  href?: string
}

type BreadcrumbsProps = ComponentProps<'nav'> & {
  items?: BreadcrumbsItem[]
}

function Breadcrumbs({ items, className, children, ...props }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumbs" className={breadcrumbsVariants({ className })} {...props}>
      {items != null ? (
        <ol
          data-slot="breadcrumbs-list"
          className="m-0 flex list-none flex-wrap items-center gap-(--minis-gap-control-sm) p-0"
        >
          {items.map((item, index) => {
            const last = index === items.length - 1
            return (
              <li key={index} data-slot="breadcrumbs-item" className="flex items-center gap-(--minis-gap-control-sm)">
                {index > 0 ? (
                  <span data-slot="breadcrumbs-separator" aria-hidden="true">
                    /
                  </span>
                ) : null}
                {last || item.href == null ? (
                  <span data-slot="breadcrumbs-page" aria-current={last ? 'page' : undefined}>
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
