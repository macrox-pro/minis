import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const cellVariants = tv({
  base: 'flex min-h-control-lg items-center gap-(--minis-gap-control-md) border-b border-border px-(--minis-padding-control-md) text-(length:--minis-font-size-text) leading-(--minis-line-height-text)',
})

type CellProps = ComponentProps<'div'>

function Cell({ className, ...props }: CellProps) {
  return <div data-slot="cell" className={cellVariants({ className })} {...props} />
}

export { Cell, cellVariants }
export type { CellProps }
