import type { ComponentProps, ElementType } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const titleVariants = tv({
  variants: {
    level: {
      '1': 'text-(length:--minis-font-size-title-1) leading-(--minis-line-height-title-1)',
      '2': 'text-(length:--minis-font-size-title-2) leading-(--minis-line-height-title-2)',
      '3': 'text-(length:--minis-font-size-title-3) leading-(--minis-line-height-title-3)',
    },
    weight: {
      '1': 'font-(weight:--minis-font-weight-1)',
      '2': 'font-(weight:--minis-font-weight-2)',
      '3': 'font-(weight:--minis-font-weight-3)',
    },
    caps: { true: 'uppercase' },
    plain: { true: 'm-0' },
  },
  defaultVariants: { level: '2', weight: '3', plain: true },
})

const tags = { '1': 'h2', '2': 'h3', '3': 'h4' } as const

/**
 * The section heading role with levels.
 */
type TitleProps = ComponentProps<'h2'> & VariantProps<typeof titleVariants> & { Component?: ElementType }

function Title({ level, weight, caps, plain, Component, className, ...props }: TitleProps) {
  const Comp = Component ?? tags[level ?? '2']
  return <Comp data-slot="title" className={titleVariants({ level, weight, caps, plain, className })} {...props} />
}

export { Title, titleVariants }
export type { TitleProps }
