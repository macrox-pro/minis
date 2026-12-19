import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const proseVariants = tv({
  base: '',
})

type ProseProps = ComponentProps<'div'>

function Prose({ className, ...props }: ProseProps) {
  return <div data-slot="prose" className={proseVariants({ className })} {...props} />
}

export { Prose, proseVariants }
export type { ProseProps }
