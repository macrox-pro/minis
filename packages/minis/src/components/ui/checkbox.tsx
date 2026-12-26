import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useFieldControl } from './field-context'

const checkboxVariants = tv({
  base: 'shrink-0 cursor-pointer appearance-none rounded-[0.25rem] border border-muted-foreground/40 bg-background bg-center bg-no-repeat text-primary-foreground checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-disabled',
  variants: {
    size: {
      sm: 'size-icon-sm',
      md: 'size-icon-md',
      lg: 'size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

type CheckboxProps = Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof checkboxVariants>

function Checkbox(controlProps: CheckboxProps) {
  const { size, className, ...props } = useFieldControl(controlProps)
  return <input type="checkbox" data-slot="checkbox" className={checkboxVariants({ size, className })} {...props} />
}

export { Checkbox, checkboxVariants }
export type { CheckboxProps }
