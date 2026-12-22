import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import { adornedPad, adornmentClass } from './adornment'

const textareaVariants = tv({
  base: 'min-h-control-lg w-full rounded-control border border-border bg-background px-(--minis-padding-control-md) py-(--minis-padding-control-sm) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
})

type TextareaProps = ComponentProps<'textarea'> & {
  before?: ReactNode
  after?: ReactNode
}

function Textarea({ className, before, after, ...props }: TextareaProps) {
  const adorned = before != null || after != null
  const field = (
    <textarea
      data-slot="textarea"
      className={textareaVariants({
        className: cn(className, adorned ? adornedPad('md', before != null, after != null) : undefined),
      })}
      {...props}
    />
  )

  if (!adorned) return field

  return (
    <span data-slot="textarea-field" className="relative block w-full">
      {before != null ? (
        <span data-slot="textarea-before" className={adornmentClass('md', 'before', 'start')}>
          {before}
        </span>
      ) : null}
      {field}
      {after != null ? (
        <span data-slot="textarea-after" className={adornmentClass('md', 'after', 'start')}>
          {after}
        </span>
      ) : null}
    </span>
  )
}

export { Textarea, textareaVariants }
export type { TextareaProps }
