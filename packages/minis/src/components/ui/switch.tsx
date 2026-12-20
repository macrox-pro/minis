import type { ComponentProps, MouseEvent } from 'react'
import { useState } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const switchVariants = tv({
  base: 'inline-flex items-center rounded-full border border-border px-0.5 text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'h-control-sm w-control-lg',
      md: 'h-control-md w-control-lg',
      lg: 'h-control-lg w-control-lg',
    },
    checked: {
      true: 'justify-end bg-primary',
      false: 'justify-start bg-secondary',
    },
  },
  defaultVariants: { size: 'md', checked: false },
})

const thumbVariants = tv({
  base: 'rounded-full bg-background',
  variants: {
    size: {
      sm: 'size-icon-sm',
      md: 'size-icon-md',
      lg: 'size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

type SwitchProps = Omit<ComponentProps<'button'>, 'onChange' | 'checked' | 'defaultChecked'> &
  Omit<VariantProps<typeof switchVariants>, 'checked'> & {
    checked?: boolean
    defaultChecked?: boolean
    onCheckedChange?: (checked: boolean) => void
  }

function Switch({
  size,
  className,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  onClick,
  children,
  ...props
}: SwitchProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultChecked)
  const isChecked = checked ?? uncontrolled

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event)
    if (event.defaultPrevented || disabled) return
    const next = !isChecked
    if (checked === undefined) setUncontrolled(next)
    onCheckedChange?.(next)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isChecked}
      data-slot="switch"
      disabled={disabled}
      className={switchVariants({ size, checked: isChecked, className })}
      onClick={handleClick}
      {...props}
    >
      <span data-slot="switch-thumb" className={thumbVariants({ size })} />
      {children != null ? <span className="sr-only">{children}</span> : null}
    </button>
  )
}

export { Switch, switchVariants }
export type { SwitchProps }
