import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const dividerVariants = tv({
  base: 'shrink-0 bg-border',
  variants: {
    orientation: {
      horizontal: 'h-px w-full',
      vertical: 'w-px self-stretch',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
})

/**
 * A 1px hairline that separates groups. `orientation` is `horizontal` or
 * `vertical`. `decorative` defaults to true and hides the line from the
 * accessibility tree; `decorative={false}` exposes a separator.
 */
type DividerProps = Omit<ComponentProps<'div'>, 'children'> &
  VariantProps<typeof dividerVariants> & {
    decorative?: boolean
  }

function Divider({ orientation = 'horizontal', decorative = true, className, ...props }: DividerProps) {
  const semantic = !decorative
  return (
    <div
      data-slot="divider"
      className={dividerVariants({ orientation, className })}
      {...props}
      role={semantic ? 'separator' : undefined}
      aria-hidden={decorative ? true : undefined}
      aria-orientation={semantic && orientation === 'vertical' ? 'vertical' : undefined}
    />
  )
}

export { Divider, dividerVariants }
export type { DividerProps }
