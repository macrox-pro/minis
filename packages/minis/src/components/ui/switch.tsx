import type { ComponentProps, ReactNode } from 'react'
import { useState } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useFieldControl } from './field-context'

const switchVariants = tv({
  base: 'inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent px-0.5 transition-colors duration-[var(--minis-switch-track-duration)] peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-disabled motion-reduce:transition-none',
  variants: {
    size: {
      sm: 'h-icon-lg w-control-md',
      md: 'h-control-sm w-control-lg',
      lg: 'h-control-md w-[calc(var(--minis-size-control-lg)+var(--minis-size-icon-md))]',
    },
    checked: {
      true: 'bg-primary',
      false: 'bg-secondary',
    },
  },
  defaultVariants: { size: 'md', checked: false },
})

/*
 * The thumb translates instead of the track jumping via justify-content. Each
 * size derives its travel inside the track's content box: track width minus
 * thumb size, the px-0.5 track padding (the space-1 step), and the 2 * 1px
 * border the `border` utility adds under border-box sizing, so the thumb lands
 * symmetrically inset on both edges for every size.
 */
const thumbVariants = tv({
  base: 'minis-motion-switch-thumb grid place-items-center overflow-hidden rounded-full bg-background',
  variants: {
    size: {
      sm: 'size-icon-md [--minis-switch-travel:calc(var(--minis-size-control-md)_-_var(--minis-size-icon-md)_-_var(--minis-space-1)_-_2px)] [&_svg]:size-icon-sm',
      md: 'size-icon-lg [--minis-switch-travel:calc(var(--minis-size-control-lg)_-_var(--minis-size-icon-lg)_-_var(--minis-space-1)_-_2px)] [&_svg]:size-icon-md',
      lg: 'size-control-sm [--minis-switch-travel:calc(var(--minis-size-control-lg)_+_var(--minis-size-icon-md)_-_var(--minis-size-control-sm)_-_var(--minis-space-1)_-_2px)] [&_svg]:size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

const switchIconVariants = tv({
  base: 'minis-motion-switch-icon pointer-events-none col-start-1 row-start-1 inline-flex items-center justify-center',
  variants: {
    state: {
      checked: 'text-primary',
      unchecked: 'text-muted-foreground',
    },
  },
  defaultVariants: { state: 'unchecked' },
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
 * that input. `children` becomes the visually hidden accessible text. Optional
 * `checkedIcon` and `uncheckedIcon` render inside the moving thumb as
 * decorative `aria-hidden`/`inert` wrappers and never change the name or form
 * contract.
 */
type SwitchProps = Omit<ComponentProps<'input'>, 'size' | 'checked'> &
  Omit<VariantProps<typeof switchVariants>, 'checked'> & {
    /** Controlled checked state. The switch is uncontrolled when omitted. */
    checked?: boolean
    /** Called with the next boolean after a toggle. */
    onCheckedChange?: (checked: boolean) => void
    /** Decorative icon rendered inside the moving thumb while checked. */
    checkedIcon?: ReactNode
    /** Decorative icon rendered inside the moving thumb while unchecked. */
    uncheckedIcon?: ReactNode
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
    checkedIcon,
    uncheckedIcon,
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
        data-state={isChecked ? 'checked' : 'unchecked'}
        className={switchVariants({ size, checked: isChecked, className })}
      >
        <span data-slot="switch-thumb" className={thumbVariants({ size })}>
          {checkedIcon != null ? (
            <span
              data-slot="switch-icon"
              data-state="checked"
              data-active={isChecked}
              aria-hidden="true"
              inert={true}
              className={switchIconVariants({ state: 'checked' })}
            >
              {checkedIcon}
            </span>
          ) : null}
          {uncheckedIcon != null ? (
            <span
              data-slot="switch-icon"
              data-state="unchecked"
              data-active={!isChecked}
              aria-hidden="true"
              inert={true}
              className={switchIconVariants({ state: 'unchecked' })}
            >
              {uncheckedIcon}
            </span>
          ) : null}
        </span>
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
