import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { DialogSurface } from './dialog'

const actionSheetVariants = tv({
  base: 'flex flex-col gap-space-2 rounded-t-surface border border-border bg-surface p-space-4 pb-[calc(var(--minis-space-4)+var(--minis-safe-bottom))] shadow-overlay outline-none',
})

/** A bottom action sheet with a denser `S4` padding. */
type ActionSheetProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Blocks implicit close requests while preserving explicit close controls. */
  dismissible?: boolean
  motion?: { enter?: number; exit?: number }
  title?: ReactNode
}

/** The action sheet of the Overlays group; Escape closes exactly once. */
function ActionSheet({ className, ...props }: ActionSheetProps) {
  return (
    <DialogSurface
      placement="bottom"
      slot="action-sheet"
      surfaceClassName={actionSheetVariants({ className })}
      {...props}
    />
  )
}

export { ActionSheet, actionSheetVariants }
export type { ActionSheetProps }
