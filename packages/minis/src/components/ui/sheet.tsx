import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const sheetVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-md) rounded-surface border border-border bg-surface p-(--minis-padding-control-md)',
})

type SheetProps = ComponentProps<'div'>

function Sheet({ className, ...props }: SheetProps) {
  return <div data-slot="sheet" className={sheetVariants({ className })} {...props} />
}

export { Sheet, sheetVariants }
export type { SheetProps }
