import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const buttonGroupVariants = tv({
  base: 'isolate inline-flex [&>*:not([data-slot=button-group]):not([data-slot=toggle-group])]:relative [&>*:not([data-slot=button-group]):not([data-slot=toggle-group])]:rounded-none [&>*:not([data-slot=button-group]):not([data-slot=toggle-group]):focus-visible]:z-10',
  variants: {
    orientation: {
      horizontal:
        'flex-row [&>*:not([data-slot=button-group]):not([data-slot=toggle-group]):first-child]:rounded-l-control [&>*:not([data-slot=button-group]):not([data-slot=toggle-group]):last-child]:rounded-r-control [&>*:not([data-slot=button-group]):not([data-slot=toggle-group]):not(:first-child)]:-ml-px',
      vertical:
        'flex-col [&>*:not([data-slot=button-group]):not([data-slot=toggle-group]):first-child]:rounded-t-control [&>*:not([data-slot=button-group]):not([data-slot=toggle-group]):last-child]:rounded-b-control [&>*:not([data-slot=button-group]):not([data-slot=toggle-group]):not(:first-child)]:-mt-px',
    },
    stretched: {
      true: 'flex w-full [&>*:not([data-slot=button-group]):not([data-slot=toggle-group])]:flex-1',
      false: '',
    },
  },
  defaultVariants: { orientation: 'horizontal', stretched: false },
})

type ButtonGroupProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  VariantProps<typeof buttonGroupVariants> & { 'data-slot'?: string }

/** Groups action Buttons into a joined control without owning their state. */
function ButtonGroup({
  orientation,
  stretched,
  className,
  children,
  ref,
  'data-slot': dataSlot,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      {...props}
      ref={ref}
      role="group"
      data-slot={dataSlot ?? 'button-group'}
      className={buttonGroupVariants({ orientation, stretched, className })}
    >
      {children}
    </div>
  )
}

export { ButtonGroup, buttonGroupVariants }
export type { ButtonGroupProps }
