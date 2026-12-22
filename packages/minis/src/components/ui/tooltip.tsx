import type { Placement } from '@floating-ui/react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { FloatingSurface } from './floating'

const tooltipVariants = tv({
  base: 'rounded-surface bg-foreground px-(--minis-space-3) py-(--minis-space-1) text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) text-background shadow-(--minis-shadow-elevated)',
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
}

/** The tooltip of the Overlays group; `placement` defaults to `top`. */
function Tooltip({ className, trigger, content, placement = 'top', delay = 0, children, ...props }: TooltipProps) {
  return (
    <FloatingSurface
      mode="hover"
      role="tooltip"
      slot="tooltip"
      trigger={trigger}
      surfaceClassName={tooltipVariants({ className })}
      placement={placement}
      delay={delay}
      {...props}
    >
      {content ?? children}
    </FloatingSurface>
  )
}

export { Tooltip, tooltipVariants }
export type { TooltipProps }
