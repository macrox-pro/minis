import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const tagVariants = tv({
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

type TagProps = ComponentProps<'span'> & VariantProps<typeof tagVariants>

function Tag({ size, className, ...props }: TagProps) {
  return <span data-slot="tag" className={tagVariants({ size, className })} {...props} />
}

export { Tag, tagVariants }
export type { TagProps }
