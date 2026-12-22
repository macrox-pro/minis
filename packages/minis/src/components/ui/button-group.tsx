import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const buttonGroupVariants = tv({
  base: 'isolate inline-flex [&>*]:relative [&>*]:rounded-none [&>*:focus-visible]:z-10',
  variants: {
    orientation: {
      horizontal:
        'flex-row [&>*:first-child]:rounded-l-control [&>*:last-child]:rounded-r-control [&>*:not(:first-child)]:-ml-px',
      vertical:
        'flex-col [&>*:first-child]:rounded-t-control [&>*:last-child]:rounded-b-control [&>*:not(:first-child)]:-mt-px',
    },
    stretched: {
      true: 'flex w-full [&>*]:flex-1',
      false: '',
    },
  },
  defaultVariants: { orientation: 'horizontal', stretched: false },
})

/**
 * Groups Buttons into one joined control with shared corners and separators.
 */
type ButtonGroupProps = ComponentProps<'div'> & VariantProps<typeof buttonGroupVariants>

function ButtonGroup({ orientation, stretched, className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={buttonGroupVariants({ orientation, stretched, className })}
      {...props}
    />
  )
}

export { ButtonGroup, buttonGroupVariants }
export type { ButtonGroupProps }
