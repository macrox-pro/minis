import type { ComponentProps, ReactElement } from 'react'

import { tv } from '../../lib/cn'
import { FloatingSurface } from './overlay'

const popoverVariants = tv({
  base: 'z-50 rounded-surface border border-border bg-surface p-(--minis-padding-control-md) outline-none',
})

type PopoverProps = Omit<ComponentProps<'div'>, 'content' | 'role'> & {
  trigger: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

function Popover({ className, trigger, ...props }: PopoverProps) {
  return (
    <FloatingSurface
      mode="click"
      role="dialog"
      slot="popover"
      trigger={trigger}
      surfaceClassName={popoverVariants({ className })}
      {...props}
    />
  )
}

export { Popover, popoverVariants }
export type { PopoverProps }
