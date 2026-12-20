import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const checkboxVariants = tv({
  base: 'rounded-control border border-border text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) accent-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'size-control-sm',
      md: 'size-control-md',
      lg: 'size-control-lg',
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
