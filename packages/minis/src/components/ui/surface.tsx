import { createElement } from 'react'
import type { ComponentProps, JSX, ReactElement } from 'react'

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
 * padding axis. Omitting `data-slot` or passing `undefined` defaults it to
 * `surface`; passing `null` omits the DOM attribute.
 */
type SurfaceElement = keyof HTMLElementTagNameMap & keyof JSX.IntrinsicElements

type SurfaceAppearance = VariantProps<typeof surfaceVariants> & {
  'data-slot'?: string | null
  className?: string
}

type SurfaceProps<Tag extends SurfaceElement = 'div'> = ComponentProps<Tag> &
  SurfaceAppearance &
  (Tag extends 'div' ? { Component?: Tag } : { Component: Tag })

function Surface<Tag extends SurfaceElement>(
  props: { Component: Tag } & ComponentProps<NoInfer<Tag>> & SurfaceAppearance,
): ReactElement
function Surface(props: SurfaceProps): ReactElement
function Surface({
  Component = 'div',
  variant,
  className,
  'data-slot': slot = 'surface',
  ...props
}: SurfaceAppearance & { Component?: SurfaceElement }) {
  return createElement(Component, {
    ...props,
    ...(slot === null ? {} : { 'data-slot': slot }),
    className: surfaceVariants({ variant, className }),
  })
}

export { Surface, surfaceVariants }
export type { SurfaceProps }
