import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import { useFieldControl } from './field-context'
import { Adorned, adornedPad } from './adornment'
import { fieldBase } from './control'

const textareaVariants = tv({
  base: cn('min-h-control-lg px-padding-control-md py-padding-control-sm', fieldBase),
})

/** A native textarea carrying the kit field look. `register()` works directly on it. */
type TextareaProps = ComponentProps<'textarea'> & {
  /** Content rendered inside the leading padding edge. */
  before?: ReactNode
  /** Content rendered inside the trailing padding edge. */
  after?: ReactNode
}

/**
 * The native textarea of the catalog. The textarea stays the root and keeps the
 * focusable `ref` unless `before` or `after` is set, in which case a
 * `textarea-field` wrapper positions the adornments at the start alignment.
 */
function Textarea(controlProps: TextareaProps) {
  const { className, before, after, ...props } = useFieldControl(controlProps)
  const adorned = before != null || after != null

  return (
    <Adorned slot="textarea" layout="inset" size="md" align="start" before={before} after={after}>
      <textarea
        data-slot="textarea"
        className={textareaVariants({
          className: cn(className, adorned ? adornedPad('md', before != null, after != null) : undefined),
        })}
        {...props}
      />
    </Adorned>
  )
}

export { Textarea, textareaVariants }
export type { TextareaProps }
