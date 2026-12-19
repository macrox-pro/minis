import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const emptyVariants = tv({
  base: '',
})

type EmptyProps = ComponentProps<'div'>

function Empty({ className, ...props }: EmptyProps) {
  return <div data-slot="empty" className={emptyVariants({ className })} {...props} />
}

export { Empty, emptyVariants }
export type { EmptyProps }
