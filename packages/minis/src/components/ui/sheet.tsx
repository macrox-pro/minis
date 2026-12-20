import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { OverlaySurface } from './overlay'

const sheetVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-md) rounded-t-surface border border-border bg-surface p-(--minis-padding-control-lg) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) outline-none',
})

type SheetProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: ReactNode
}

function Sheet({ className, ...props }: SheetProps) {
  return <OverlaySurface placement="bottom" slot="sheet" surfaceClassName={sheetVariants({ className })} {...props} />
}

export { Sheet, sheetVariants }
export type { SheetProps }
