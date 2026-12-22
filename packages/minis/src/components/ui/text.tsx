import type { ComponentProps, ElementType } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const textVariants = tv({
  base: 'm-0 text-size-body leading-text',
  variants: {
    weight: {
      '1': 'font-weight-1',
      '2': 'font-weight-2',
      '3': 'font-weight-3',
    },
    caps: { true: 'uppercase' },
  },
  defaultVariants: { weight: '3' },
})

/**
 * The body text role.
 */
type TextProps = ComponentProps<'span'> & VariantProps<typeof textVariants> & { Component?: ElementType }

function Text({ weight, caps, Component = 'span', className, ...props }: TextProps) {
  return <Component data-slot="text" className={textVariants({ weight, caps, className })} {...props} />
}

export { Text, textVariants }
export type { TextProps }
