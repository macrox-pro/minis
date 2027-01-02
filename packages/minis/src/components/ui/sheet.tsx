import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { DialogSurface } from './dialog'

const sheetVariants = tv({
  base: 'flex flex-col gap-space-2 rounded-t-surface border border-border bg-surface p-space-5 pb-[calc(var(--minis-space-5)+var(--minis-safe-bottom))] text-size-body leading-text shadow-overlay outline-none',
})

/** A bottom sheet with an `overlay` elevation. */
type SheetProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Blocks implicit close requests while preserving explicit close controls. */
  dismissible?: boolean
  motion?: { enter?: number; exit?: number }
  title?: ReactNode
}

/** The bottom sheet of the Overlays group; Escape closes exactly once. */
function Sheet({ className, ...props }: SheetProps) {
  return <DialogSurface placement="bottom" slot="sheet" surfaceClassName={sheetVariants({ className })} {...props} />
}

export { Sheet, sheetVariants }
export type { SheetProps }
