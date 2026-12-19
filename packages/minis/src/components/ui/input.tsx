import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const inputVariants = tv({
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

type InputProps = Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof inputVariants>

function Input({ size, className, ...props }: InputProps) {
  return <input data-slot="input" className={inputVariants({ size, className })} {...props} />
}

export { Input, inputVariants }
export type { InputProps }
