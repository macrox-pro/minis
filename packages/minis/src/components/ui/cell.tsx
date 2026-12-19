import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const cellVariants = tv({
  base: '',
})

type CellProps = ComponentProps<'div'>

function Cell({ className, ...props }: CellProps) {
  return <div data-slot="cell" className={cellVariants({ className })} {...props} />
}

export { Cell, cellVariants }
export type { CellProps }
