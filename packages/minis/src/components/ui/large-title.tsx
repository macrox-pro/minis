import type { ComponentProps, ElementType } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const largeTitleVariants = tv({
  base: 'text-(length:--minis-font-size-large-title) leading-(--minis-line-height-large-title)',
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
 * The largest display heading role.
 */
type LargeTitleProps = ComponentProps<'h1'> & VariantProps<typeof largeTitleVariants> & { Component?: ElementType }

function LargeTitle({ weight, caps, plain, Component = 'h1', className, ...props }: LargeTitleProps) {
  return (
    <Component data-slot="large-title" className={largeTitleVariants({ weight, caps, plain, className })} {...props} />
  )
}

export { LargeTitle, largeTitleVariants }
export type { LargeTitleProps }
