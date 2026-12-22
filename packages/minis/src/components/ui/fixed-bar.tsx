import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const fixedBarVariants = tv({
  base: 'inset-x-0 z-10',
  variants: {
    side: {
      top: 'top-0 pt-safe-top',
      bottom: 'bottom-0 pb-safe-bottom',
    },
    position: {
      sticky: 'sticky',
      fixed: 'fixed',
    },
    filled: {
      true: '',
      false: 'bg-transparent',
    },
  },
  compoundVariants: [
    { side: 'top', filled: true, class: 'border-b border-border bg-header shadow-(--minis-shadow-bar)' },
    { side: 'bottom', filled: true, class: 'border-t border-border bg-bottom-bar shadow-(--minis-shadow-bar)' },
  ],
  defaultVariants: { side: 'bottom', position: 'sticky', filled: true },
})

/**
 * A sticky or fixed bar pinned to the top or bottom edge with safe-area padding.
 */
type FixedBarProps = ComponentProps<'div'> & VariantProps<typeof fixedBarVariants>

function FixedBar({ side, position, filled, className, ...props }: FixedBarProps) {
  return <div data-slot="fixed-bar" className={fixedBarVariants({ side, position, filled, className })} {...props} />
}

export { FixedBar, fixedBarVariants }
export type { FixedBarProps }
