import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'

const segmentedControlVariants = tv({
  base: 'inline-flex gap-(--minis-gap-control-sm) rounded-control bg-secondary p-1',
})

const segmentVariants = tv({
  base: 'inline-flex items-center gap-(--minis-gap-control-sm) rounded-control px-(--minis-padding-control-sm) py-1 text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled) [&_svg]:size-icon-sm',
  variants: {
    selected: {
      true: 'bg-background text-foreground',
      false: 'text-muted-foreground',
    },
  },
  defaultVariants: { selected: false },
})

type SegmentedControlItem = {
  value: string
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
}

type SegmentedControlProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  items?: SegmentedControlItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

function SegmentedControl({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  children,
  ...props
}: SegmentedControlProps) {
  const first = items?.[0]?.value ?? ''
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? first,
    onChange: onValueChange,
  })
  const enabled = items?.filter((item) => !item.disabled) ?? []

  function move(delta: number) {
    if (enabled.length === 0) return
    const index = Math.max(
      0,
      enabled.findIndex((item) => item.value === current),
    )
    const next = enabled[(index + delta + enabled.length) % enabled.length]
    if (next != null) setCurrent(next.value)
  }

  return (
    <div
      role="radiogroup"
      data-slot="segmented-control"
      className={segmentedControlVariants({ className })}
      {...props}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        props.onKeyDown?.(event)
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault()
          move(1)
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault()
          move(-1)
        }
      }}
    >
      {items?.map((item) => {
        const selected = item.value === current
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            data-slot="segmented-control-item"
            className={segmentVariants({ selected })}
            onClick={() => setCurrent(item.value)}
          >
            {item.icon != null ? (
              <span data-slot="segmented-control-icon" className="inline-flex shrink-0">
                {item.icon}
              </span>
            ) : null}
            {item.label}
          </button>
        )
      })}
      {items == null ? children : null}
    </div>
  )
}

export { SegmentedControl, segmentedControlVariants }
export type { SegmentedControlItem, SegmentedControlProps }
