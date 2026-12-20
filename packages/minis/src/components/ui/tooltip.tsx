import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const tooltipVariants = tv({
  base: 'rounded-surface bg-foreground px-(--minis-padding-control-sm) py-1 text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) text-background',
})

type TooltipProps = ComponentProps<'div'>

function Tooltip({ className, ...props }: TooltipProps) {
  return <div data-slot="tooltip" className={tooltipVariants({ className })} {...props} />
}

export { Tooltip, tooltipVariants }
export type { TooltipProps }
