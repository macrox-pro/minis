import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const checkboxVariants = tv({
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

type CheckboxProps = Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof checkboxVariants>

function Checkbox({ size, className, ...props }: CheckboxProps) {
  return <input type="checkbox" data-slot="checkbox" className={checkboxVariants({ size, className })} {...props} />
}

export { Checkbox, checkboxVariants }
export type { CheckboxProps }
