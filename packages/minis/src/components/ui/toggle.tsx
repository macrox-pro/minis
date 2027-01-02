import { createContext, useContext } from 'react'
import type { ComponentProps, MouseEvent } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { Button } from './button'

type ToggleVariant = 'ghost' | 'outline'
type ToggleSize = 'sm' | 'md' | 'lg'

const toggleVariants = tv({
  variants: {
    pressed: {
      true: 'bg-secondary ring-2 ring-current ring-inset',
      false: '',
    },
  },
  defaultVariants: { pressed: false },
})

type ToggleGroupContextValue = {
  disabled: boolean
  size?: ToggleSize
  variant?: ToggleVariant
  values: readonly string[]
  requestPressed: (value: string, pressed: boolean, activeKey?: string) => void
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null)

type ToggleProps = Omit<ComponentProps<'button'>, 'type' | 'value' | 'defaultValue' | 'aria-pressed'> &
  VariantProps<typeof toggleVariants> & {
    pressed?: boolean
    defaultPressed?: boolean
    onPressedChange?: (pressed: boolean) => void
    /** Nonempty sibling identity when this Toggle belongs to a ToggleGroup. */
    value?: string
    variant?: ToggleVariant
    size?: ToggleSize
  }

function Toggle({
  pressed,
  defaultPressed,
  onPressedChange,
  value,
  variant,
  size,
  disabled,
  className,
  children,
  onClick,
  'aria-disabled': ariaDisabled,
  ref,
  ...props
}: ToggleProps) {
  const group = useContext(ToggleGroupContext)
  const [uncontrolledPressed, setPressed] = useControllableState<boolean>({
    value: group == null ? pressed : undefined,
    defaultValue: defaultPressed ?? false,
    onChange: group == null ? onPressedChange : undefined,
  })
  const hasGroupValue = typeof value === 'string' && value.length > 0
  const isPressed = group == null ? uncontrolledPressed : hasGroupValue && group.values.includes(value)
  const isDisabled = Boolean(disabled || group?.disabled)
  const ariaDisabledValue = isDisabled ? true : ariaDisabled
  const isAriaDisabled = ariaDisabledValue === true || ariaDisabledValue === 'true'

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event)
    if (event.defaultPrevented || isDisabled || isAriaDisabled) return
    if (group != null) {
      if (hasGroupValue) group.requestPressed(value, !isPressed, event.currentTarget.dataset.toggleKey)
      return
    }
    setPressed((previous) => !previous)
  }

  return (
    <Button
      {...props}
      ref={ref}
      type="button"
      variant={variant ?? group?.variant ?? 'ghost'}
      size={size ?? group?.size ?? 'md'}
      disabled={isDisabled}
      aria-disabled={ariaDisabledValue}
      aria-pressed={isPressed}
      data-slot="toggle"
      data-state={isPressed ? 'on' : 'off'}
      className={toggleVariants({ pressed: isPressed, className })}
      onClick={handleClick}
    >
      {children}
    </Button>
  )
}

export { Toggle, ToggleGroupContext, toggleVariants }
export type { ToggleProps }
