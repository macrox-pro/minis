import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const tagVariants = tv({
  base: 'inline-flex items-center rounded-control border border-border bg-background px-(--minis-padding-control-sm) text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) font-(weight:--minis-font-weight-2) text-foreground',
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
