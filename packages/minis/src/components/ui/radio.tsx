import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useFieldControl } from './field-context'

const radioVariants = tv({
  base: 'shrink-0 cursor-pointer appearance-none rounded-full border border-muted-foreground/40 bg-background checked:border-primary checked:bg-[radial-gradient(circle,var(--minis-primary)_0_38%,transparent_40%)] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-disabled',
  variants: {
    size: {
      sm: 'size-icon-sm',
      md: 'size-icon-md',
      lg: 'size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

type RadioProps = Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof radioVariants>

function Radio(controlProps: RadioProps) {
  const { size, className, ...props } = useFieldControl(controlProps)
  return <input type="radio" data-slot="radio" className={radioVariants({ size, className })} {...props} />
}

export { Radio, radioVariants }
export type { RadioProps }
