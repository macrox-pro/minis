import type { ComponentProps, ElementType } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const captionVariants = tv({
  base: 'm-0',
  variants: {
    level: {
      '1': 'text-size-caption-1 leading-caption-1',
      '2': 'text-size-caption-2 leading-caption-2',
    },
    weight: {
      '1': 'font-weight-1',
      '2': 'font-weight-2',
      '3': 'font-weight-3',
    },
    caps: { true: 'uppercase' },
  },
  defaultVariants: { level: '1', weight: '3' },
})

/**
 * The small annotation role with two levels.
 */
type CaptionProps = ComponentProps<'span'> & VariantProps<typeof captionVariants> & { Component?: ElementType }

function Caption({ level, weight, caps, Component = 'span', className, ...props }: CaptionProps) {
  return <Component data-slot="caption" className={captionVariants({ level, weight, caps, className })} {...props} />
}

export { Caption, captionVariants }
export type { CaptionProps }
