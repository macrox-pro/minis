import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const cardVariants = tv({
  base: 'flex flex-col overflow-hidden rounded-surface text-foreground',
  variants: {
    variant: {
      surface: 'border border-border bg-surface',
      outlined: 'border border-border bg-transparent',
      elevated: 'bg-surface shadow-(--minis-shadow-elevated)',
      subtle: 'border border-transparent bg-secondary',
    },
    padding: {
      none: 'gap-0 p-0',
      sm: 'gap-(--minis-space-2) p-(--minis-space-3)',
      md: 'gap-(--minis-space-2) p-(--minis-space-4)',
      lg: 'gap-(--minis-space-3) p-(--minis-space-5)',
    },
  },
  defaultVariants: { variant: 'surface', padding: 'md' },
})

const cardRecipe = defineVariants({
  slots: {
    media: 'w-full [&_img]:block [&_img]:w-full',
  },
})

const cardSlotVariants = tv(cardRecipe)

/**
 * The card of the Display group. Variants carry distinct semantics:
 * `surface` is the bordered fill, `outlined` is a border without fill,
 * `elevated` is a borderless fill with the `elevated` shadow, and `subtle`
 * is a secondary fill without a border. Slot content renders media, header,
 * body, and footer in that order; `body` replaces `children`.
 */
type CardProps = ComponentProps<'div'> &
  VariantProps<typeof cardVariants> & {
    header?: ReactNode
    media?: ReactNode
    body?: ReactNode
    footer?: ReactNode
  }

function Card({ variant, padding, header, media, body, footer, children, className, ...props }: CardProps) {
  const slots = cardSlotVariants()

  return (
    <div data-slot="card" className={cardVariants({ variant, padding, className })} {...props}>
      {media != null ? (
        <div data-slot="card-media" className={slots.media()}>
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
