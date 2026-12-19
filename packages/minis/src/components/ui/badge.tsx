import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const badgeVariants = tv({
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

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

function Badge({ size, className, ...props }: BadgeProps) {
  return <span data-slot="badge" className={badgeVariants({ size, className })} {...props} />
}

export { Badge, badgeVariants }
export type { BadgeProps }
