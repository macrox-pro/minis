import type { Placement } from '@floating-ui/react'
import type { ComponentProps, ReactElement } from 'react'

import { cn, tv } from '../../lib/cn'
import { FloatingSurface } from './floating'

const popoverVariants = tv({
  base: 'rounded-surface border border-border bg-surface p-space-4 shadow-overlay',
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
  /** Blocks implicit close requests while preserving the trigger and explicit close controls. */
  dismissible?: boolean
  /** Floating UI placement, default `bottom-start`. */
  placement?: Placement
  /** Per-instance float enter and exit durations in milliseconds; zero disables a motion. */
  motion?: { enter?: number; exit?: number }
}

/** The popover of the Overlays group; `placement` defaults to `bottom-start`. */
function Popover({ className, trigger, placement = 'bottom-start', ...props }: PopoverProps) {
  return (
    <FloatingSurface
      mode="click"
      role="dialog"
      slot="popover"
      trigger={trigger}
      surfaceClassName={popoverVariants({ className: cn('max-w-full [overflow-wrap:anywhere]', className) })}
      placement={placement}
      constrainWidth
      {...props}
    />
  )
}

export { Popover, popoverVariants }
export type { PopoverProps }
