import type { Placement } from '@floating-ui/react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { FloatingSurface } from './floating'

const tooltipVariants = tv({
  base: 'max-w-[min(20rem,calc(100vw-1rem))] rounded-control bg-foreground px-space-3 py-space-1 text-size-caption-1 leading-caption-1 break-words text-background shadow-elevated',
})

/**
 * A hover tooltip following the Floating UI recipe: opens on mouse hover and
 * keyboard focus, ignores touch, and closes on trigger click, Escape, and an
 * outside press. The trigger gains `aria-describedby`; the positioning
 * transform stays on the outer element while only the inner content animates.
 */
type TooltipProps = Omit<ComponentProps<'div'>, 'content' | 'role' | 'style'> & {
  /** The single element that shows the tooltip. */
  trigger: ReactElement
  /** The tooltip text or markup. */
  content: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Floating UI placement, default `top`. */
  placement?: Placement
  /** Hover delay in milliseconds; a number or `{ open, close }`, default `0`. */
  delay?: number | { open?: number; close?: number }
  /** Per-tooltip enter and exit durations in milliseconds; `0` disables a motion. */
  motion?: { enter?: number; exit?: number }
}

/** The tooltip of the Overlays group; `placement` defaults to `top`. */
function Tooltip({
  className,
  trigger,
  content,
  placement = 'top',
  delay = 0,
  motion,
  children,
  ...props
}: TooltipProps) {
  return (
    <FloatingSurface
      mode="hover"
      role="tooltip"
      slot="tooltip"
      trigger={trigger}
      surfaceClassName={tooltipVariants({ className })}
      placement={placement}
      delay={delay}
      motion={motion}
      showArrow
      {...props}
    >
      {content ?? children}
    </FloatingSurface>
  )
}

export { Tooltip, tooltipVariants }
export type { TooltipProps }
