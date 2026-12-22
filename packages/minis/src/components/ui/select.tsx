import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { adornedPad, adornmentClass } from './adornment'

const selectVariants = tv({
  base: 'w-full rounded-control border border-border bg-background text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'h-control-sm px-(--minis-padding-control-sm)',
      md: 'h-control-md px-(--minis-padding-control-md)',
      lg: 'h-control-lg px-(--minis-padding-control-lg)',
    },
  },
  defaultVariants: { size: 'md' },
})

type SelectProps = Omit<ComponentProps<'select'>, 'size'> &
  VariantProps<typeof selectVariants> & {
    before?: ReactNode
    after?: ReactNode
  }

function Select({ size, className, before, after, children, ...props }: SelectProps) {
  const adorned = before != null || after != null
  const field = (
    <select
      data-slot="select"
      className={selectVariants({
        size,
        className: cn(className, adorned ? adornedPad(size, before != null, after != null) : undefined),
      })}
      {...props}
    >
      {children}
    </select>
  )

  if (!adorned) return field

  return (
    <span data-slot="select-field" className="relative block w-full">
      {before != null ? (
        <span data-slot="select-before" className={adornmentClass(size, 'before', 'center')}>
          {before}
        </span>
      ) : null}
      {field}
      {after != null ? (
        <span data-slot="select-after" className={adornmentClass(size, 'after', 'center')}>
          {after}
        </span>
      ) : null}
    </span>
  )
}

export { Select, selectVariants }
export type { SelectProps }
