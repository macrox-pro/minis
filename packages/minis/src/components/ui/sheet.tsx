import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { DialogSurface } from './dialog'

const sheetVariants = tv({
  base: 'flex flex-col gap-(--minis-space-2) rounded-t-surface border border-border bg-surface p-(--minis-space-5) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) shadow-(--minis-shadow-overlay) outline-none',
})

/** A bottom sheet with an `overlay` elevation. */
type SheetProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: ReactNode
}

/** The bottom sheet of the Overlays group; Escape closes exactly once. */
function Sheet({ className, ...props }: SheetProps) {
  return <DialogSurface placement="bottom" slot="sheet" surfaceClassName={sheetVariants({ className })} {...props} />
}

export { Sheet, sheetVariants }
export type { SheetProps }
