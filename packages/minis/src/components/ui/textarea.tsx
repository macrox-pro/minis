import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const textareaVariants = tv({
  base: 'min-h-control-lg w-full rounded-control border border-border bg-background px-(--minis-padding-control-md) py-(--minis-padding-control-sm) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
})

type TextareaProps = ComponentProps<'textarea'>

function Textarea({ className, ...props }: TextareaProps) {
  return <textarea data-slot="textarea" className={textareaVariants({ className })} {...props} />
}

export { Textarea, textareaVariants }
export type { TextareaProps }
