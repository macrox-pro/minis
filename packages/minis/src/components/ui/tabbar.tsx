import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useRef } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { useRoving } from '../../lib/use-roving'

const tabbarRecipe = defineVariants({
  slots: {
    base: 'flex w-full border-t border-border bg-bottom-bar shadow-(--minis-shadow-bar)',
    item: 'relative flex min-h-control-lg min-w-0 flex-1 flex-col items-center justify-center gap-(--minis-space-1) px-(--minis-space-2) focus-visible:ring-2 focus-visible:ring-ring active:brightness-(--minis-pressed-brightness) disabled:opacity-(--minis-opacity-disabled)',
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

/**
 * The bottom navigation bar with icons, labels, and badges.
 */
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
  const slots = tabbarVariants()
  const itemRefs = useRef(new Map<string, HTMLButtonElement>())

  const roving = useRoving({
    values: items?.map((item) => item.value) ?? [],
    current,
    onSelect: (next) => {
      setCurrent(next)
      itemRefs.current.get(next)?.focus()
    },
    isDisabled: (next) => items?.find((item) => item.value === next)?.disabled ?? false,
  })

  return (
    <nav
      data-slot="tabbar"
      aria-label={ariaLabel}
      className={slots.base({ className })}
      {...props}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        props.onKeyDown?.(event)
        roving(event)
      }}
    >
      {items?.map((item) => {
        const selected = item.value === current
        const itemSlots = tabbarVariants({ selected })
        return (
          <button
            key={item.value}
            ref={(node) => {
              if (node == null) itemRefs.current.delete(item.value)
              else itemRefs.current.set(item.value, node)
            }}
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
