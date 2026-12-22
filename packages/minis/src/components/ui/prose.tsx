import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const proseVariants = tv({
  base: 'flex flex-col gap-(--minis-space-2) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) text-foreground [&_h1]:m-0 [&_h2]:m-0 [&_p]:m-0',
})

/**
 * An article body that lays out long-form blocks with a vertical rhythm.
 */
type ProseProps = ComponentProps<'div'>

function Prose({ className, ...props }: ProseProps) {
  return <div data-slot="prose" className={proseVariants({ className })} {...props} />
}

export { Prose, proseVariants }
export type { ProseProps }
