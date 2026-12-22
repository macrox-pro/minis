import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { DialogSurface } from './dialog'

const actionSheetVariants = tv({
  base: 'flex flex-col gap-(--minis-space-2) rounded-t-surface border border-border bg-surface p-(--minis-space-4) shadow-(--minis-shadow-overlay) outline-none',
})

/** A bottom action sheet with a denser `S4` padding. */
type ActionSheetProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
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
