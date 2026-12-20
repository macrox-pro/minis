import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const spinnerVariants = tv({
  base: 'inline-flex items-center justify-center text-muted-foreground',
  variants: {
    size: {
      sm: 'size-control-sm [&_svg]:size-icon-sm',
      md: 'size-control-md [&_svg]:size-icon-md',
      lg: 'size-control-lg [&_svg]:size-icon-lg',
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
