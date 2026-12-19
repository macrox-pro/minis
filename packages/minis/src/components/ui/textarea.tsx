import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const textareaVariants = tv({
  base: 'rounded-control text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3)',
})

type TextareaProps = ComponentProps<'textarea'>

function Textarea({ className, ...props }: TextareaProps) {
  return <textarea data-slot="textarea" className={textareaVariants({ className })} {...props} />
}

export { Textarea, textareaVariants }
export type { TextareaProps }
