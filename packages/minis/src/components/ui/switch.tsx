import type { ComponentProps } from 'react'
import { useState } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useFieldControl } from './field-context'

const switchVariants = tv({
  base: 'inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent px-0.5 transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-disabled motion-reduce:transition-none',
  variants: {
    size: {
      sm: 'h-icon-lg w-control-md',
      md: 'h-control-sm w-control-lg',
      lg: 'h-control-md w-[calc(var(--minis-size-control-lg)+var(--minis-size-icon-md))]',
    },
    checked: {
      true: 'justify-end bg-primary',
      false: 'justify-start bg-secondary',
    },
  },
  defaultVariants: { size: 'md', checked: false },
})

const thumbVariants = tv({
  base: 'minis-motion-switch-thumb rounded-full bg-background',
  variants: {
    size: {
      sm: 'size-icon-md',
      md: 'size-icon-lg',
      lg: 'size-control-sm',
    },
  },
  defaultVariants: { size: 'md' },
})

const switchRecipe = defineVariants({
  slots: {
    field: 'inline-flex cursor-pointer items-center has-[:disabled]:cursor-not-allowed',
    input: 'peer sr-only',
    label: 'sr-only',
  },
})

const switchSlotVariants = tv(switchRecipe)

/**
 * A native checkbox wearing the kit switch track. The visually hidden input is
 * the form control — it owns `id`, `ref`, `name`, `disabled`, the aria
 * attributes, and native `onChange`. Use `Controller` for form state. The
 * visible track is driven by `peer-focus-visible` and `peer-disabled` states of
 * that input. `children` becomes the visually hidden accessible text.
 */
type SwitchProps = Omit<ComponentProps<'input'>, 'size' | 'checked'> &
  Omit<VariantProps<typeof switchVariants>, 'checked'> & {
    /** Controlled checked state. The switch is uncontrolled when omitted. */
    checked?: boolean
    /** Called with the next boolean after a toggle. */
    onCheckedChange?: (checked: boolean) => void
  }

/** The kit switch: a hidden native checkbox under an animated track. */
function Switch(controlProps: SwitchProps) {
  const {
    size,
    className,
    checked,
    defaultChecked = false,
    onCheckedChange,
    onChange,
    disabled,
    children,
    ref,
    ...props
  } = useFieldControl(controlProps)
  const [uncontrolled, setUncontrolled] = useState(defaultChecked)
  const isChecked = checked ?? uncontrolled
  const slots = switchSlotVariants()

  return (
    <label data-slot="switch-field" className={slots.field()}>
      <input
        {...props}
        ref={ref}
        type="checkbox"
        role="switch"
        data-slot="switch"
        checked={isChecked}
        disabled={disabled}
        className={slots.input()}
        onChange={(event) => {
          if (checked === undefined) setUncontrolled(event.target.checked)
          onCheckedChange?.(event.target.checked)
          onChange?.(event)
        }}
      />
      <span
        data-slot="switch-control"
        aria-hidden="true"
        className={switchVariants({ size, checked: isChecked, className })}
      >
        <span data-slot="switch-thumb" className={thumbVariants({ size })} />
      </span>
      {children != null ? (
        <span data-slot="switch-label" className={slots.label()}>
          {children}
        </span>
      ) : null}
    </label>
  )
}

export { Switch, switchVariants }
export type { SwitchProps }
