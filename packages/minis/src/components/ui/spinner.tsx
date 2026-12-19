import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const spinnerVariants = tv({
  base: '',
  variants: {
    size: {
      sm: 'h-control-sm',
      md: 'h-control-md',
      lg: 'h-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

type SpinnerProps = ComponentProps<'span'> & VariantProps<typeof spinnerVariants>

function Spinner({ size, className, ...props }: SpinnerProps) {
  return <span data-slot="spinner" className={spinnerVariants({ size, className })} {...props} />
}

export { Spinner, spinnerVariants }
export type { SpinnerProps }
