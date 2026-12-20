import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const emptyVariants = tv({
  base: 'flex flex-col items-center gap-(--minis-gap-control-sm) p-(--minis-padding-control-lg) text-center text-muted-foreground',
})

type EmptyProps = ComponentProps<'div'>

function Empty({ className, ...props }: EmptyProps) {
  return <div data-slot="empty" className={emptyVariants({ className })} {...props} />
}

export { Empty, emptyVariants }
export type { EmptyProps }
