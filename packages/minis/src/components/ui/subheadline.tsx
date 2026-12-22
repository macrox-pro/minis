import type { ComponentProps, ElementType } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const subheadlineVariants = tv({
  variants: {
    level: {
      '1': 'text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)',
      '2': 'text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2)',
    },
    weight: {
      '1': 'font-(weight:--minis-font-weight-1)',
      '2': 'font-(weight:--minis-font-weight-2)',
      '3': 'font-(weight:--minis-font-weight-3)',
    },
    caps: { true: 'uppercase' },
    plain: { true: 'm-0' },
  },
  defaultVariants: { level: '1', weight: '3', plain: true },
})

/**
 * The supporting copy role with two levels.
 */
type SubheadlineProps = ComponentProps<'h6'> & VariantProps<typeof subheadlineVariants> & { Component?: ElementType }

function Subheadline({ level, weight, caps, plain, Component = 'h6', className, ...props }: SubheadlineProps) {
  return (
    <Component
      data-slot="subheadline"
      className={subheadlineVariants({ level, weight, caps, plain, className })}
      {...props}
    />
  )
}

export { Subheadline, subheadlineVariants }
export type { SubheadlineProps }
