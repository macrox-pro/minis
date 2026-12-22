import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { adornedPad, adornmentClass } from './adornment'

const inputVariants = tv({
  base: 'w-full rounded-control border border-border bg-background text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'h-control-sm px-(--minis-padding-control-sm)',
      md: 'h-control-md px-(--minis-padding-control-md)',
      lg: 'h-control-lg px-(--minis-padding-control-lg)',
    },
  },
  defaultVariants: { size: 'md' },
})

type InputProps = Omit<ComponentProps<'input'>, 'size'> &
  VariantProps<typeof inputVariants> & {
    before?: ReactNode
    after?: ReactNode
  }

function Input({ size, className, before, after, ...props }: InputProps) {
  const adorned = before != null || after != null
  const field = (
    <input
      data-slot="input"
      className={inputVariants({
        size,
        className: cn(className, adorned ? adornedPad(size, before != null, after != null) : undefined),
      })}
      {...props}
    />
  )

  if (!adorned) return field

  return (
    <span data-slot="input-field" className="relative block w-full">
      {before != null ? (
        <span data-slot="input-before" className={adornmentClass(size, 'before', 'center')}>
          {before}
        </span>
      ) : null}
      {field}
      {after != null ? (
        <span data-slot="input-after" className={adornmentClass(size, 'after', 'center')}>
          {after}
        </span>
      ) : null}
    </span>
  )
}

export { Input, inputVariants }
export type { InputProps }
