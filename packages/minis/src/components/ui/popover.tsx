import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const popoverVariants = tv({
  base: 'rounded-surface border border-border bg-surface p-(--minis-padding-control-md)',
})

type PopoverProps = ComponentProps<'div'>

function Popover({ className, ...props }: PopoverProps) {
  return <div data-slot="popover" className={popoverVariants({ className })} {...props} />
}

export { Popover, popoverVariants }
export type { PopoverProps }
