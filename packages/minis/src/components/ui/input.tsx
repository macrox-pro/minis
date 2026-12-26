import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useFieldControl } from './field-context'
import { Adorned, adornedPad } from './adornment'
import { fieldBase, fieldSizes } from './control'

const inputVariants = tv({
  base: fieldBase,
  variants: {
    size: fieldSizes,
  },
  defaultVariants: { size: 'md' },
})

/** A native text input carrying the kit field look. `register()` works directly on it. */
type InputProps = Omit<ComponentProps<'input'>, 'size'> &
  VariantProps<typeof inputVariants> & {
    /** Content rendered inside the leading padding edge. */
    before?: ReactNode
    /** Content rendered inside the trailing padding edge. */
    after?: ReactNode
  }

/**
 * The native text input of the catalog. The input stays the root and keeps the
 * focusable `ref` unless `before` or `after` is set, in which case an
 * `input-field` wrapper positions the adornments over the control padding.
 */
function Input(controlProps: InputProps) {
  const { size, className, before, after, ...props } = useFieldControl(controlProps)
  const adorned = before != null || after != null

  return (
    <Adorned slot="input" layout="inset" size={size ?? null} before={before} after={after}>
      <input
        data-slot="input"
        className={inputVariants({
          size,
          className: cn(className, adorned ? adornedPad(size, before != null, after != null) : undefined),
        })}
        {...props}
      />
    </Adorned>
  )
}

export { Input, inputVariants }
export type { InputProps }
