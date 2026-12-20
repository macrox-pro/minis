import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'

const tabbarRecipe = defineVariants({
  slots: {
    base: 'flex w-full border-t border-border bg-bottom-bar',
    item: 'relative flex min-h-control-lg min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 focus-visible:ring-2 focus-visible:ring-ring active:brightness-(--minis-pressed-brightness) disabled:opacity-(--minis-opacity-disabled)',
    icon: 'relative inline-flex size-icon-lg items-center justify-center [&_svg]:size-icon-lg',
    label:
      'max-w-full truncate text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2) font-(weight:--minis-font-weight-2)',
    badge: 'absolute -top-1 -right-2',
  },
  variants: {
    selected: {
      true: { item: 'text-accent' },
      false: { item: 'text-muted-foreground' },
    },
  },
  defaultVariants: { selected: false },
})

const tabbarVariants = tv(tabbarRecipe)

type TabbarItem = {
  value: string
  label: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  disabled?: boolean
}

type TabbarProps = Omit<ComponentProps<'nav'>, 'defaultValue' | 'onChange'> & {
  items?: TabbarItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

function Tabbar({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  children,
  'aria-label': ariaLabel = 'Tabs',
  ...props
}: TabbarProps) {
  const first = items?.[0]?.value ?? ''
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? first,
    onChange: onValueChange,
  })
  const enabled = items?.filter((item) => !item.disabled) ?? []
  const slots = tabbarVariants()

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
    <nav
      data-slot="tabbar"
      aria-label={ariaLabel}
      className={slots.base({ className })}
      {...props}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        props.onKeyDown?.(event)
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          move(1)
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          move(-1)
        }
        if (event.key === 'Home') {
          event.preventDefault()
          const firstEnabled = enabled[0]
          if (firstEnabled != null) setCurrent(firstEnabled.value)
        }
        if (event.key === 'End') {
          event.preventDefault()
          const lastEnabled = enabled[enabled.length - 1]
          if (lastEnabled != null) setCurrent(lastEnabled.value)
        }
      }}
    >
      {items?.map((item) => {
        const selected = item.value === current
        const itemSlots = tabbarVariants({ selected })
        return (
          <button
            key={item.value}
            type="button"
            aria-current={selected ? 'page' : undefined}
            disabled={item.disabled}
            data-slot="tabbar-item"
            className={itemSlots.item()}
            onClick={() => setCurrent(item.value)}
          >
            {item.icon != null ? (
              <span data-slot="tabbar-icon" className={itemSlots.icon()}>
                {item.icon}
                {item.badge != null ? (
                  <span data-slot="tabbar-badge" className={itemSlots.badge()}>
                    {item.badge}
                  </span>
                ) : null}
              </span>
            ) : null}
            <span data-slot="tabbar-label" className={itemSlots.label()}>
              {item.label}
            </span>
          </button>
        )
      })}
      {items == null ? children : null}
    </nav>
  )
}

export { Tabbar, tabbarVariants }
export type { TabbarItem, TabbarProps }
