import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const sheetVariants = tv({
  base: 'rounded-surface',
})

type SheetProps = ComponentProps<'div'>

function Sheet({ className, ...props }: SheetProps) {
  return <div data-slot="sheet" className={sheetVariants({ className })} {...props} />
}

export { Sheet, sheetVariants }
export type { SheetProps }
