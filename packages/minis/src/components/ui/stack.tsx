import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const stackVariants = tv({
  base: 'flex',
  variants: {
    direction: {
      column: 'flex-col',
      row: 'flex-row',
    },
    gap: {
      none: 'gap-0',
      sm: 'gap-space-2',
      md: 'gap-space-3',
      lg: 'gap-space-4',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
    },
    justify: {
      between: 'justify-between',
    },
  },
  defaultVariants: { direction: 'column', gap: 'md', align: 'stretch' },
})

/**
 * The layout stack: direction, four gap steps, alignment, and optional main-axis distribution.
 */
type StackProps = ComponentProps<'div'> & VariantProps<typeof stackVariants>

function Stack({ direction, gap, align, justify, className, ...props }: StackProps) {
  return <div data-slot="stack" className={stackVariants({ direction, gap, align, justify, className })} {...props} />
}

export { Stack, stackVariants }
export type { StackProps }
