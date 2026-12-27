import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { Surface } from './surface'
import type { SurfaceProps } from './surface'

const cardRootVariants = tv({
  base: 'flex flex-col text-foreground',
})

const cardVariants = tv({
  base: 'flex w-full flex-col overflow-hidden',
  variants: {
    padding: {
      none: 'gap-0 p-0',
      sm: 'gap-space-2 p-space-3',
      md: 'gap-space-2 p-space-4',
      lg: 'gap-space-3 p-space-5',
    },
  },
  defaultVariants: { padding: 'md' },
})

const cardRecipe = defineVariants({
  slots: {
    media: 'w-full [&_img]:block [&_img]:w-full',
  },
})

const cardSlotVariants = tv(cardRecipe)

/**
 * The card of the Display group. Public variants stay `surface`, `outlined`,
 * `elevated`, and `subtle`; Card nests Surface and passes that variant through.
 * Four padding steps set the inner gap and padding. Slot content renders media,
 * header, body, and footer in that order; `body` replaces `children`.
 *
 * The root `div[data-slot="card"]` wrapper stays: it is the element callers
 * style and attach props and refs to, and tests and stories select it, so
 * removing it would change the DOM. Full-bleed media and the `overflow-hidden`
 * clip need the inner padded element, and Surface deliberately has no padding
 * axis, so the four padding steps have no identical segment to lift into
 * Surface.
 */
type CardProps = ComponentProps<'div'> &
  VariantProps<typeof cardVariants> & {
    variant?: SurfaceProps['variant']
    header?: ReactNode
    media?: ReactNode
    body?: ReactNode
    footer?: ReactNode
  }

function Card({ variant = 'surface', padding, header, media, body, footer, children, className, ...props }: CardProps) {
  const slots = cardSlotVariants()

  return (
    <div data-slot="card" className={cardRootVariants({ className })} {...props}>
      <Surface variant={variant} className={cardVariants({ padding })}>
        {media != null ? (
          <div data-slot="card-media" className={slots.media()}>
            {media}
          </div>
        ) : null}
        {header != null ? <div data-slot="card-header">{header}</div> : null}
        {body != null ? <div data-slot="card-body">{body}</div> : children}
        {footer != null ? <div data-slot="card-footer">{footer}</div> : null}
      </Surface>
    </div>
  )
}

export { Card, cardVariants }
export type { CardProps }
