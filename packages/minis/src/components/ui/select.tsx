import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const selectVariants = tv({
  base: 'rounded-control text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3)',
  variants: {
    size: {
      sm: 'h-control-sm',
      md: 'h-control-md',
      lg: 'h-control-lg',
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
