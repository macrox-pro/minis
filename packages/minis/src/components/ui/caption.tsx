import type { ComponentProps, ElementType } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const captionVariants = tv({
  base: 'm-0',
  variants: {
    level: {
      '1': 'text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)',
      '2': 'text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2)',
    },
    weight: {
      '1': 'font-(weight:--minis-font-weight-1)',
      '2': 'font-(weight:--minis-font-weight-2)',
      '3': 'font-(weight:--minis-font-weight-3)',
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
