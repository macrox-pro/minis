import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const actionSheetVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-sm) rounded-surface border border-border bg-surface p-(--minis-padding-control-md)',
})

type ActionSheetProps = ComponentProps<'div'>

function ActionSheet({ className, ...props }: ActionSheetProps) {
  return <div data-slot="action-sheet" className={actionSheetVariants({ className })} {...props} />
}

export { ActionSheet, actionSheetVariants }
export type { ActionSheetProps }
