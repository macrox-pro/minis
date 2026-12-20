import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const proseVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-md) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) text-foreground [&_h1]:m-0 [&_h2]:m-0 [&_p]:m-0',
})

type ProseProps = ComponentProps<'div'>

function Prose({ className, ...props }: ProseProps) {
  return <div data-slot="prose" className={proseVariants({ className })} {...props} />
}

export { Prose, proseVariants }
export type { ProseProps }
