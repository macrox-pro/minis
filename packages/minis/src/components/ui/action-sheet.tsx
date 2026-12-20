import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { OverlaySurface } from './overlay'

const actionSheetVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-sm) rounded-t-surface border border-border bg-surface p-(--minis-padding-control-md) outline-none',
})

type ActionSheetProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: ReactNode
}

function ActionSheet({ className, ...props }: ActionSheetProps) {
  return (
    <OverlaySurface
      placement="bottom"
      slot="action-sheet"
      surfaceClassName={actionSheetVariants({ className })}
      {...props}
    />
  )
}

export { ActionSheet, actionSheetVariants }
export type { ActionSheetProps }
