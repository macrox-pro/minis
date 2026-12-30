import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { Adorned, adornedPad } from './adornment'
import { fieldBase, fieldSizes } from './control'
import { useFieldControl } from './field-context'
import { ChevronDownIcon } from './icons'

const nativeSelectVariants = tv({
  base: cn(fieldBase, 'appearance-none'),
  variants: {
    size: {
      sm: cn(
        fieldSizes.sm,
        'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
      ),
      md: cn(
        fieldSizes.md,
        'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
      ),
      lg: cn(
        fieldSizes.lg,
        'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
      ),
    },
  },
  defaultVariants: { size: 'md' },
})

const nativeSelectAfterVariants = tv({
  base: 'pointer-events-none inline-flex items-center',
  variants: {
    size: {
      sm: 'gap-gap-control-sm',
      md: 'gap-gap-control-md',
      lg: 'gap-gap-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

/** The native select carrying the kit field look. `register()` works directly on it. */
type NativeSelectProps = Omit<ComponentProps<'select'>, 'size'> &
  VariantProps<typeof nativeSelectVariants> & {
    /** Content rendered inside the leading padding edge. */
    before?: ReactNode
    /** Content rendered inside the trailing padding edge, before the built-in chevron. */
    after?: ReactNode
  }

/**
 * The native select of the catalog: the platform option menu stays native
 * (`register()`, ref, name and validation work directly), while the field
 * hides the native arrow (`appearance-none`) and draws the kit chevron inside
 * the trailing adornment slot so icon and text never overlap.
 */
function NativeSelect(controlProps: NativeSelectProps) {
  const { size, className, before, after, children, ...props } = useFieldControl(controlProps)
  const adorned = before != null || after != null

  return (
    <Adorned
      slot="native-select"
      layout="inset"
      size={size ?? null}
      before={before}
      after={
        <span className={nativeSelectAfterVariants({ size })}>
          {after}
          <ChevronDownIcon />
        </span>
      }
    >
      <select
        data-slot="native-select"
        className={cn(
          nativeSelectVariants({ size, className }),
          adorned ? adornedPad(size, before != null, true, after != null) : undefined,
        )}
        {...props}
      >
        {children}
      </select>
    </Adorned>
  )
}

export { NativeSelect, nativeSelectVariants }
export type { NativeSelectProps }
