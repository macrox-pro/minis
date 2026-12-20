import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const badgeVariants = tv({
  base: 'inline-flex items-center justify-center rounded-full font-(weight:--minis-font-weight-2)',
  variants: {
    variant: {
      primary: 'bg-primary text-primary-foreground',
      secondary: 'bg-secondary text-foreground',
      destructive: 'bg-destructive text-destructive-foreground',
    },
    size: {
      sm: 'h-icon-sm min-w-icon-sm px-1 text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2)',
      md: 'h-icon-md min-w-icon-md px-1.5 text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)',
      lg: 'h-icon-lg min-w-icon-lg px-1.5 text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)',
    },
    type: {
      count: '',
      dot: 'min-w-0 p-0',
    },
  },
  compoundVariants: [
    { type: 'dot', size: 'sm', class: 'size-1.5' },
    { type: 'dot', size: 'md', class: 'size-2' },
    { type: 'dot', size: 'lg', class: 'size-2.5' },
  ],
  defaultVariants: { variant: 'primary', size: 'md', type: 'count' },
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

function Badge({ variant, size, type = 'count', max, className, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={badgeVariants({ variant, size, type, className })} {...props}>
      {type === 'dot' ? null : formatCount(children, max)}
    </span>
  )
}

export { Badge, badgeVariants }
export type { BadgeProps }
