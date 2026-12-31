import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, ReactNode } from 'react'
import { useRef } from 'react'

import { useSelectionIndicator } from '../../hooks/use-selection-indicator'
import { defineVariants, tv } from '../../lib/cn'
import { useSelection } from '../../lib/use-selection'

const tabbarRecipe = defineVariants({
  slots: {
    base: 'relative flex w-full border-t border-border bg-bottom-bar shadow-bar',
    item: 'group relative flex min-h-control-lg min-w-0 flex-1 flex-col items-center justify-center px-space-2 focus-visible:ring-2 focus-visible:ring-ring active:brightness-pressed disabled:opacity-disabled',
    content: 'flex flex-col items-center justify-center gap-space-1',
    icon: 'relative inline-flex size-icon-lg items-center justify-center [&_svg]:size-icon-lg',
    label: 'max-w-full truncate text-size-caption-2 leading-caption-2 font-weight-2',
    placeholder: 'size-icon-lg shrink-0 rounded-full bg-current opacity-disabled',
    badge: 'absolute -top-1 -right-2',
  },
  variants: {
    selected: {
      true: { item: 'text-accent' },
      false: { item: 'text-muted-foreground' },
    },
    showLabels: {
      true: {},
      false: { label: 'sr-only' },
    },
    pressAnimation: {
      none: {},
      'scale-down': {
        content:
          'motion-safe:transition-transform motion-safe:duration-[120ms] motion-safe:ease-out motion-safe:group-active:scale-[0.94]',
      },
      'scale-up': {
        content:
          'motion-safe:transition-transform motion-safe:duration-[120ms] motion-safe:ease-out motion-safe:group-active:scale-[1.06]',
      },
    },
  },
  defaultVariants: { selected: false, showLabels: true, pressAnimation: 'none' },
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
 * Faded circle shown when labels are hidden and an item has no icon.
 * Internal to Tabbar; never re-exported from the package barrels.
 */
function TabbarPlaceholder() {
  const slots = tabbarVariants()
  return <span aria-hidden="true" className={slots.placeholder()} />
}

/**
 * The bottom navigation bar with icons, labels, and badges.
 */
type TabbarProps = Omit<ComponentProps<'nav'>, 'defaultValue' | 'onChange'> & {
  items?: TabbarItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  showLabels?: boolean
  /** Selection indicator motion: omitted/`true` (220ms), `false`/0 instant, or `{ duration, easing }`. */
  animation?: boolean | { duration?: number; easing?: string }
  /**
   * Opt-in press feedback on the item's inner content: `scale-down` (0.94) or
   * `scale-up` (1.06) during native `:active` over 120ms ease-out. Independent
   * of the indicator `animation`, disabled under reduced motion and never
   * applied to the hit target or indicator.
   */
  pressAnimation?: 'none' | 'scale-down' | 'scale-up'
}

function Tabbar({
  items,
  value,
  defaultValue,
  onValueChange,
  showLabels = true,
  animation,
  pressAnimation = 'none',
  className,
  children,
  'aria-label': ariaLabel = 'Tabs',
  ref,
  ...props
}: TabbarProps) {
  const selection = useSelection({ items: items ?? [], value, defaultValue, onChange: onValueChange })
  const navRef = useRef<HTMLElement>(null)
  const mergedNavRef = useMergeRefs([navRef, ref])
  const indicator = useSelectionIndicator({
    containerRef: navRef,
    values: items?.map((item) => item.value) ?? [],
    selected: selection.selected,
    animation,
    targetSelector: '[data-slot="tabbar-icon"]',
  })
  const slots = tabbarVariants({ showLabels })

  return (
    <nav
      ref={mergedNavRef}
      data-slot="tabbar"
      aria-label={ariaLabel}
      className={slots.base({ className })}
      {...props}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        selection.onKeyDown(
          event,
          event.key,
          event.target instanceof HTMLButtonElement ? event.target.dataset.value : undefined,
        )
      }}
    >
      {items != null ? (
        <span
          data-slot="tabbar-indicator"
          aria-hidden="true"
          data-ready={indicator.ready ? 'true' : 'false'}
          className="minis-motion-indicator pointer-events-none absolute start-0 top-0 rounded-full bg-secondary"
          style={indicator.style}
        />
      ) : null}
      {items?.map((item) => {
        const selected = item.value === selection.selected
        const itemSlots = tabbarVariants({ selected, showLabels, pressAnimation })
        const showPlaceholder = !showLabels && item.icon == null
        return (
          <button
            key={item.value}
            ref={(node) => {
              selection.register(item.value, node)
              indicator.registerItem(item.value, node)
            }}
            type="button"
            aria-current={selected ? 'page' : undefined}
            disabled={item.disabled}
            data-slot="tabbar-item"
            data-value={item.value}
            className={itemSlots.item()}
            onClick={() => selection.setCurrent(item.value)}
          >
            <span data-slot="tabbar-content" className={itemSlots.content()}>
              {item.icon != null ? (
                <span data-slot="tabbar-icon" className={itemSlots.icon()}>
                  {item.icon}
                  {item.badge != null ? (
                    <span data-slot="tabbar-badge" className={itemSlots.badge()}>
                      {item.badge}
                    </span>
                  ) : null}
                </span>
              ) : showPlaceholder ? (
                <span data-slot="tabbar-icon" className={itemSlots.icon()}>
                  <TabbarPlaceholder />
                </span>
              ) : null}
              <span data-slot="tabbar-label" className={itemSlots.label()}>
                {item.label}
              </span>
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
