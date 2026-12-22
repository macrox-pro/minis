import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const badgeVariants = tv({
  base: 'inline-flex shrink-0 items-center justify-center rounded-full font-(weight:--minis-font-weight-2) tabular-nums',
  variants: {
    mode: {
      new: 'bg-primary text-primary-foreground',
      prominent: 'bg-destructive text-destructive-foreground',
    },
    size: {
      sm: '',
      md: '',
      lg: '',
    },
    type: {
      count: '',
      dot: 'p-0',
    },
  },
  compoundVariants: [
    {
      type: 'count',
      size: 'sm',
      class:
        'h-icon-sm min-w-icon-sm px-(--minis-space-1) text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2)',
    },
    {
      type: 'count',
      size: 'md',
      class:
        'h-icon-md min-w-icon-md px-(--minis-space-1) text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)',
    },
    {
      type: 'count',
      size: 'lg',
      class:
        'h-icon-lg min-w-icon-lg px-(--minis-space-1) text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)',
    },
    { type: 'dot', size: 'sm', class: 'size-1.5' },
    { type: 'dot', size: 'md', class: 'size-2' },
    { type: 'dot', size: 'lg', class: 'size-2.5' },
  ],
  defaultVariants: { mode: 'new', size: 'md', type: 'count' },
})

type BadgeProps = ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    max?: number
  }

function formatCount(children: ReactNode, max?: number) {
  if (max == null) return children
  const numeric = typeof children === 'number' ? children : typeof children === 'string' ? Number(children) : Number.NaN
  if (!Number.isFinite(numeric)) return children
  return numeric > max ? `${max}+` : String(numeric)
}

function Badge({ mode, size, type = 'count', max, className, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={badgeVariants({ mode, size, type, className })} {...props}>
      {type === 'dot' ? null : formatCount(children, max)}
    </span>
  )
}

export { Badge, badgeVariants }
export type { BadgeProps }
