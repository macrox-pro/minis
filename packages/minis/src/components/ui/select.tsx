import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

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

type SelectProps = Omit<ComponentProps<'select'>, 'size'> & VariantProps<typeof selectVariants>

function Select({ size, className, ...props }: SelectProps) {
  return <select data-slot="select" className={selectVariants({ size, className })} {...props} />
}

export { Select, selectVariants }
export type { SelectProps }
