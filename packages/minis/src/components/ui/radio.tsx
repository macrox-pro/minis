import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const radioVariants = tv({
  base: 'rounded-full border border-border text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) accent-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'size-control-sm',
      md: 'size-control-md',
      lg: 'size-control-lg',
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
