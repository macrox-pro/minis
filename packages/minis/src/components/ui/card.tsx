import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const cardVariants = tv({
  base: 'flex flex-col overflow-hidden rounded-surface text-foreground',
  variants: {
    variant: {
      surface: 'border border-border bg-surface',
      outlined: 'border border-border bg-surface',
      elevated: 'border border-border bg-surface',
      subtle: 'border border-transparent bg-secondary',
    },
    padding: {
      none: 'gap-0 p-0',
      sm: 'gap-(--minis-gap-control-sm) p-(--minis-padding-control-sm)',
      md: 'gap-(--minis-gap-control-md) p-(--minis-padding-control-md)',
      lg: 'gap-(--minis-gap-control-lg) p-(--minis-padding-control-lg)',
    },
  },
  defaultVariants: { variant: 'surface', padding: 'md' },
})

type CardProps = ComponentProps<'div'> &
  VariantProps<typeof cardVariants> & {
    header?: ReactNode
    media?: ReactNode
    body?: ReactNode
    footer?: ReactNode
  }

function Card({ variant, padding, header, media, body, footer, children, className, ...props }: CardProps) {
  return (
    <div data-slot="card" className={cardVariants({ variant, padding, className })} {...props}>
      {media != null ? (
        <div data-slot="card-media" className="w-full [&_img]:block [&_img]:w-full">
          {media}
        </div>
      ) : null}
      {header != null ? <div data-slot="card-header">{header}</div> : null}
      {body != null ? <div data-slot="card-body">{body}</div> : children}
      {footer != null ? <div data-slot="card-footer">{footer}</div> : null}
    </div>
  )
}

export { Card, cardVariants }
export type { CardProps }
