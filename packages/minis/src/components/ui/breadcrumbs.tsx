import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'

const breadcrumbsRecipe = defineVariants({
  slots: {
    base: 'flex flex-wrap items-center gap-space-2 text-size-subheadline-1 leading-subheadline-1',
    list: 'm-0 flex list-none flex-wrap items-center gap-space-2 p-0',
    item: 'flex items-center gap-space-2',
    link: 'text-link hover:underline',
    page: '',
    ellipsis: '',
  },
  variants: {
    current: {
      true: { page: 'text-foreground' },
      false: { page: 'text-muted-foreground' },
    },
  },
  defaultVariants: { current: false },
})

const breadcrumbsSlotVariants = tv(breadcrumbsRecipe)

const breadcrumbsVariants = tv({
  base: breadcrumbsRecipe.slots.base,
})

const breadcrumbsSeparatorVariants = tv({
  base: 'text-muted-foreground',
  variants: {
    divider: {
      slash: '',
      chevron: '',
      dot: '',
    },
  },
  defaultVariants: { divider: 'chevron' },
})

type BreadcrumbsItem = {
  label: ReactNode
  href?: string
}

type BreadcrumbsDivider = 'slash' | 'chevron' | 'dot'

/**
 * The default Breadcrumbs separator. `children` replaces the divider glyph.
 */
type BreadcrumbsSeparatorProps = ComponentProps<'span'> & {
  divider?: BreadcrumbsDivider
}

/**
 * A breadcrumb trail with a separator between the caller rows.
 */
type BreadcrumbsProps = ComponentProps<'nav'> & {
  items?: BreadcrumbsItem[]
  divider?: BreadcrumbsDivider
  maxItems?: number
  separator?: ReactNode
}

function dividerGlyph(divider: BreadcrumbsDivider) {
  if (divider === 'slash') return '/'
  if (divider === 'dot') return '·'
  return '›'
}

function BreadcrumbsSeparator({ divider = 'chevron', children, className, ...props }: BreadcrumbsSeparatorProps) {
  return (
    <span
      data-slot="breadcrumbs-separator"
      aria-hidden="true"
      className={breadcrumbsSeparatorVariants({ divider, className })}
      {...props}
    >
      {children ?? dividerGlyph(divider)}
    </span>
  )
}

function Breadcrumbs({
  items,
  divider = 'chevron',
  maxItems = 4,
  separator,
  className,
  children,
  ...props
}: BreadcrumbsProps) {
  // A collapse needs the first item, an ellipsis, and the current page, so
  // `maxItems` below three behaves as three.
  const max = Math.max(3, maxItems)
  const first = items?.[0]
  const collapsed = items != null && first != null && items.length > max
  const visible = collapsed ? [first, ...items.slice(items.length - (max - 2))] : items
  const ellipsisIndex = collapsed ? 1 : -1
  const slots = breadcrumbsSlotVariants()

  function renderSeparator() {
    if (separator != null) return separator
    return <BreadcrumbsSeparator divider={divider} />
  }

  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumbs" className={breadcrumbsVariants({ className })} {...props}>
      {visible != null ? (
        <ol data-slot="breadcrumbs-list" className={slots.list()}>
          {visible.map((item, index) => {
            const last = index === visible.length - 1
            const itemSlots = breadcrumbsSlotVariants({ current: last })
            return (
              <li key={index} data-slot="breadcrumbs-item" className={itemSlots.item()}>
                {index === ellipsisIndex ? (
                  <>
                    {renderSeparator()}
                    <span data-slot="breadcrumbs-ellipsis" aria-hidden="true" className={itemSlots.ellipsis()}>
                      …
                    </span>
                  </>
                ) : null}
                {index > 0 ? renderSeparator() : null}
                {last || item.href == null ? (
                  <span
                    data-slot="breadcrumbs-page"
                    aria-current={last ? 'page' : undefined}
                    className={itemSlots.page()}
                  >
                    {item.label}
                  </span>
                ) : (
                  <a data-slot="breadcrumbs-link" className={itemSlots.link()} href={item.href}>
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

export { Breadcrumbs, BreadcrumbsSeparator, breadcrumbsVariants }
export type { BreadcrumbsItem, BreadcrumbsProps, BreadcrumbsSeparatorProps }
