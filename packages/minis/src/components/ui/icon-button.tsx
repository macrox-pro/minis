import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const iconButtonVariants = tv({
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

type IconButtonProps = ComponentProps<'button'> & VariantProps<typeof iconButtonVariants>

function IconButton({ size, className, ...props }: IconButtonProps) {
  return <button type="button" data-slot="icon-button" className={iconButtonVariants({ size, className })} {...props} />
}

export { IconButton, iconButtonVariants }
export type { IconButtonProps }
