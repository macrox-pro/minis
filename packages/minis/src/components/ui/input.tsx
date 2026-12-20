import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const inputVariants = tv({
  base: 'w-full rounded-control border border-border bg-background text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'h-control-sm px-(--minis-padding-control-sm)',
      md: 'h-control-md px-(--minis-padding-control-md)',
      lg: 'h-control-lg px-(--minis-padding-control-lg)',
    },
  },
  defaultVariants: { size: 'md' },
})

type InputProps = Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof inputVariants>

function Input({ size, className, ...props }: InputProps) {
  return <input data-slot="input" className={inputVariants({ size, className })} {...props} />
}

export { Input, inputVariants }
export type { InputProps }
