import type { ComponentProps, ElementType } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const headlineVariants = tv({
  base: 'text-(length:--minis-font-size-headline) leading-(--minis-line-height-headline)',
  variants: {
    weight: {
      '1': 'font-(weight:--minis-font-weight-1)',
      '2': 'font-(weight:--minis-font-weight-2)',
      '3': 'font-(weight:--minis-font-weight-3)',
    },
    caps: { true: 'uppercase' },
    plain: { true: 'm-0' },
  },
  defaultVariants: { weight: '3', plain: true },
})

/**
 * The emphasized content heading role.
 */
type HeadlineProps = ComponentProps<'h5'> & VariantProps<typeof headlineVariants> & { Component?: ElementType }

function Headline({ weight, caps, plain, Component = 'h5', className, ...props }: HeadlineProps) {
  return <Component data-slot="headline" className={headlineVariants({ weight, caps, plain, className })} {...props} />
}

export { Headline, headlineVariants }
export type { HeadlineProps }
