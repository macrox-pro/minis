import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const surfaceVariants = tv({
  base: 'rounded-surface',
  variants: {
    variant: {
      surface: 'border border-border bg-surface',
      outlined: 'border border-border bg-transparent',
      elevated: 'bg-surface shadow-elevated',
      subtle: 'border border-transparent bg-secondary',
    },
  },
  defaultVariants: { variant: 'surface' },
})

/**
 * The shared look block of the Display group. Variants carry the same looks as
 * Card: `surface` is the bordered fill, `outlined` is a border without fill,
 * `elevated` is a borderless fill with the `elevated` shadow, and `subtle` is a
 * secondary fill without a border. Surface owns `rounded-surface` and has no
 * padding axis.
 */
type SurfaceProps = ComponentProps<'div'> & VariantProps<typeof surfaceVariants>

function Surface({ variant, className, ...props }: SurfaceProps) {
  return <div data-slot="surface" className={surfaceVariants({ variant, className })} {...props} />
}

export { Surface, surfaceVariants }
export type { SurfaceProps }
