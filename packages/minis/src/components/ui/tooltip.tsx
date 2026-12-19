import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const tooltipVariants = tv({
  base: 'rounded-surface',
})

type TooltipProps = ComponentProps<'div'>

function Tooltip({ className, ...props }: TooltipProps) {
  return <div data-slot="tooltip" className={tooltipVariants({ className })} {...props} />
}

export { Tooltip, tooltipVariants }
export type { TooltipProps }
