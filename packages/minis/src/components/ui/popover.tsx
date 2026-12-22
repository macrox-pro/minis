import type { Placement } from '@floating-ui/react'
import type { ComponentProps, ReactElement } from 'react'

import { tv } from '../../lib/cn'
import { FloatingSurface } from './floating'

const popoverVariants = tv({
  base: 'rounded-surface border border-border bg-surface p-(--minis-space-4) shadow-(--minis-shadow-overlay)',
})

/**
 * A click popover following the Floating UI recipe: opens on trigger press,
 * closes on Escape and an outside press, and traps focus non-modally while
 * open. The positioning transform stays on the outer element while only the
 * inner content animates.
 */
type PopoverProps = Omit<ComponentProps<'div'>, 'content' | 'role' | 'style'> & {
  /** The single element that opens the popover. */
  trigger: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Floating UI placement, default `bottom-start`. */
  placement?: Placement
}

/** The popover of the Overlays group; `placement` defaults to `bottom-start`. */
function Popover({ className, trigger, placement = 'bottom-start', ...props }: PopoverProps) {
  return (
    <FloatingSurface
      mode="click"
      role="dialog"
      slot="popover"
      trigger={trigger}
      surfaceClassName={popoverVariants({ className })}
      placement={placement}
      {...props}
    />
  )
}

export { Popover, popoverVariants }
export type { PopoverProps }
