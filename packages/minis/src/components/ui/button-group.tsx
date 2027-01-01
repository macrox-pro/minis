import type { ComponentProps, ReactNode } from 'react'
import { createContext, useContext } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'

const buttonGroupVariants = tv({
  base: 'isolate inline-flex [&>*]:relative [&>*]:rounded-none [&>*:focus-visible]:z-10',
  variants: {
    orientation: {
      horizontal:
        'flex-row [&>*:first-child]:rounded-l-control [&>*:last-child]:rounded-r-control [&>*:not(:first-child)]:-ml-px',
      vertical:
        'flex-col [&>*:first-child]:rounded-t-control [&>*:last-child]:rounded-b-control [&>*:not(:first-child)]:-mt-px',
    },
    stretched: {
      true: 'flex w-full [&>*]:flex-1',
      false: '',
    },
  },
  defaultVariants: { orientation: 'horizontal', stretched: false },
})

type ButtonGroupContextValue = {
  disabled: boolean
  isPressed: (value: string) => boolean
  toggle: (value: string) => void
}

const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null)

function useButtonGroupContext() {
  return useContext(ButtonGroupContext)
}

type ButtonGroupCommonProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  VariantProps<typeof buttonGroupVariants> & {
    children?: ReactNode
  }

type ButtonGroupSingleProps = ButtonGroupCommonProps & {
  /** Enables group-managed pressed state for child Buttons; omit for layout-only grouping. */
  toggleMode: 'single'
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  disabled?: boolean
}

type ButtonGroupMultipleProps = ButtonGroupCommonProps & {
  /** Enables group-managed pressed state for child Buttons; omit for layout-only grouping. */
  toggleMode: 'multiple'
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: readonly string[]) => void
  disabled?: boolean
}

type ButtonGroupUnmanagedProps = ButtonGroupCommonProps & {
  toggleMode?: undefined
  disabled?: never
}

type ButtonGroupProps = ButtonGroupSingleProps | ButtonGroupMultipleProps | ButtonGroupUnmanagedProps

function ButtonGroupSurface({
  context,
  disabled: _disabled,
  orientation,
  stretched,
  className,
  children,
  ...props
}: ButtonGroupCommonProps & { context: ButtonGroupContextValue | null; disabled?: boolean }) {
  return (
    <ButtonGroupContext.Provider value={context}>
      <div
        role="group"
        data-slot="button-group"
        className={buttonGroupVariants({ orientation, stretched, className })}
        {...props}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  )
}

function ButtonGroupSingle({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  orientation,
  stretched,
  className,
  children,
  ...props
}: Omit<ButtonGroupSingleProps, 'toggleMode'>) {
  const [current, setCurrent] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  })
  const context: ButtonGroupContextValue = {
    disabled,
    isPressed: (item) => current === item,
    toggle: (item) => setCurrent((previous) => (previous === item ? null : item)),
  }
  return (
    <ButtonGroupSurface
      context={context}
      disabled={disabled}
      orientation={orientation}
      stretched={stretched}
      className={className}
      {...props}
    >
      {children}
    </ButtonGroupSurface>
  )
}

function ButtonGroupMultiple({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  orientation,
  stretched,
  className,
  children,
  ...props
}: Omit<ButtonGroupMultipleProps, 'toggleMode'>) {
  const [current, setCurrent] = useControllableState<readonly string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
  })
  const selected = new Set(current)
  const context: ButtonGroupContextValue = {
    disabled,
    isPressed: (item) => selected.has(item),
    toggle: (item) =>
      setCurrent((previous) =>
        previous.includes(item) ? previous.filter((entry) => entry !== item) : [...previous, item],
      ),
  }
  return (
    <ButtonGroupSurface
      context={context}
      disabled={disabled}
      orientation={orientation}
      stretched={stretched}
      className={className}
      {...props}
    >
      {children}
    </ButtonGroupSurface>
  )
}

/**
 * Groups Buttons into one joined control with shared corners and separators.
 * With `toggleMode`, managed native Buttons with unique string `value`s share a
 * single or multiple pressed selection through the nearest group context.
 */
function ButtonGroup(props: ButtonGroupProps) {
  if (props.toggleMode === 'single') {
    const { toggleMode: _toggleMode, ...singleProps } = props
    return <ButtonGroupSingle {...singleProps} />
  }
  if (props.toggleMode === 'multiple') {
    const { toggleMode: _toggleMode, ...multipleProps } = props
    return <ButtonGroupMultiple {...multipleProps} />
  }
  return <ButtonGroupSurface context={null} {...props} />
}

export { ButtonGroup, buttonGroupVariants, useButtonGroupContext }
export type { ButtonGroupContextValue, ButtonGroupProps }
