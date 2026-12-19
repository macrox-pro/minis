import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const radioVariants = tv({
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

type RadioProps = Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof radioVariants>

function Radio({ size, className, ...props }: RadioProps) {
  return <input type="radio" data-slot="radio" className={radioVariants({ size, className })} {...props} />
}

export { Radio, radioVariants }
export type { RadioProps }
