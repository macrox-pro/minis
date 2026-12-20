import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { FloatingSurface } from './overlay'

const tooltipVariants = tv({
  base: 'z-50 rounded-surface bg-foreground px-(--minis-padding-control-sm) py-1 text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) text-background',
})

type TooltipProps = Omit<ComponentProps<'div'>, 'content' | 'role'> & {
  trigger: ReactElement
  content: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

function Tooltip({ className, trigger, content, children, ...props }: TooltipProps) {
  return (
    <FloatingSurface
      mode="hover"
      role="tooltip"
      slot="tooltip"
      trigger={trigger}
      surfaceClassName={tooltipVariants({ className })}
      {...props}
    >
      {content ?? children}
    </FloatingSurface>
  )
}

export { Tooltip, tooltipVariants }
export type { TooltipProps }
