import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useFieldControl } from './field-context'
import { Adorned, adornedPad } from './adornment'
import { fieldBase, fieldSizes } from './control'

const selectVariants = tv({
  base: fieldBase,
  variants: {
    size: fieldSizes,
  },
  defaultVariants: { size: 'md' },
})

/** A native select carrying the kit field look. `register()` works directly on it. */
type SelectProps = Omit<ComponentProps<'select'>, 'size'> &
  VariantProps<typeof selectVariants> & {
    /** Content rendered inside the leading padding edge. */
    before?: ReactNode
    /** Content rendered inside the trailing padding edge. */
    after?: ReactNode
  }

/**
 * The native select of the catalog. The select stays the root and keeps the
 * focusable `ref` unless `before` or `after` is set, in which case a
 * `select-field` wrapper positions the adornments over the control padding.
 */
function Select(controlProps: SelectProps) {
  const { size, className, before, after, children, ...props } = useFieldControl(controlProps)
  const adorned = before != null || after != null

  return (
    <Adorned slot="select" layout="inset" size={size ?? null} before={before} after={after}>
      <select
        data-slot="select"
        className={selectVariants({
          size,
          className: cn(className, adorned ? adornedPad(size, before != null, after != null) : undefined),
        })}
        {...props}
      >
        {children}
      </select>
    </Adorned>
  )
}

export { Select, selectVariants }
export type { SelectProps }
