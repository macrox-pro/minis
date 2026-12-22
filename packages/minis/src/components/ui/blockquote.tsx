import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Caption } from './caption'

const blockquoteVariants = tv({
  base: 'relative rounded-surface border-l-2 border-accent bg-secondary/80 py-(--minis-space-4) pr-(--minis-space-5) pl-(--minis-space-4) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) text-foreground',
})

const blockquoteRecipe = defineVariants({
  slots: {
    cite: 'mt-(--minis-space-2)',
    caption: 'text-muted-foreground',
    icon: 'absolute top-(--minis-space-2) right-(--minis-space-2) text-accent',
    glyph: 'size-icon-sm',
  },
})

const blockquoteSlotVariants = tv(blockquoteRecipe)

/**
 * A quoted block with an accent rail, optional cite, and a quote icon.
 */
type BlockquoteProps = ComponentProps<'blockquote'> & {
  cite?: string
  icon?: ReactNode
}

function Blockquote({ cite, icon, className, children, ...props }: BlockquoteProps) {
  const slots = blockquoteSlotVariants()

  return (
    <blockquote data-slot="blockquote" cite={cite} className={blockquoteVariants({ className })} {...props}>
      <div data-slot="blockquote-content">{children}</div>
      {cite != null ? (
        <footer data-slot="blockquote-cite" className={slots.cite()}>
          <Caption className={slots.caption()}>{cite}</Caption>
        </footer>
      ) : null}
      <span data-slot="blockquote-icon" aria-hidden="true" className={slots.icon()}>
        {icon ?? (
          <svg viewBox="0 0 16 16" className={slots.glyph()} fill="currentColor">
            <path d="M3.2 10.4c0-2.3 1.3-4.2 3.4-5.2l.6 1.1C5.8 7 5.2 8 5.1 9.1H7.4V13H3.2v-2.6Zm6.4 0c0-2.3 1.3-4.2 3.4-5.2l.6 1.1c-1.4.7-2 1.7-2.1 2.8H13.8V13H9.6v-2.6Z" />
          </svg>
        )}
      </span>
    </blockquote>
  )
}

export { Blockquote, blockquoteVariants }
export type { BlockquoteProps }
