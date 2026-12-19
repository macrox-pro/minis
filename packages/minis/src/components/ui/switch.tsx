import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const switchVariants = tv({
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

type SwitchProps = ComponentProps<'button'> & VariantProps<typeof switchVariants>

function Switch({ size, className, ...props }: SwitchProps) {
  return <button type="button" data-slot="switch" className={switchVariants({ size, className })} {...props} />
}

export { Switch, switchVariants }
export type { SwitchProps }
