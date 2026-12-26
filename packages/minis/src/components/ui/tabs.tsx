import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useSelection } from '../../lib/use-selection'

const tabsVariants = tv({
  base: 'flex min-w-0 flex-col gap-space-2',
})

const tabListVariants = tv({
  base: 'flex gap-space-2 overflow-x-auto border-b border-border',
})

const tabVariants = tv({
  base: 'inline-flex items-center gap-space-2 border-b-2 border-transparent px-space-3 py-space-2 text-size-subheadline-1 leading-subheadline-1 text-muted-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring disabled:opacity-disabled [&_svg]:size-icon-sm',
  variants: {
    selected: {
      true: 'border-primary text-foreground',
      false: '',
    },
  },
  defaultVariants: { selected: false },
})

const tabsRecipe = defineVariants({
  slots: {
    icon: 'inline-flex shrink-0',
  },
})

const tabsSlotVariants = tv(tabsRecipe)

type TabsItem = {
  value: string
  label: ReactNode
  icon?: ReactNode
  content?: ReactNode
  disabled?: boolean
}

/**
 * A tablist with arrow-key navigation through the shared roving handler:
 * ArrowRight and ArrowLeft move the selection and the focus with wrap, Home and
 * End jump to the enabled ends. Without `value` the first enabled tab is
 * selected; a disabled or removed selection falls back to the first enabled
 * tab without reporting a change. The selected tab renders its panel below.
 */
type TabsProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  items?: TabsItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

function Tabs({ items, value, defaultValue, onValueChange, className, children, ...props }: TabsProps) {
  const baseId = useId()
  const selection = useSelection({ items: items ?? [], value, defaultValue, onChange: onValueChange })
  const selectedIndex = items?.findIndex((item) => item.value === selection.selected) ?? -1
  const panel = items?.[selectedIndex]
  const slots = tabsSlotVariants()

  return (
    <div
      data-slot="tabs"
      className={tabsVariants({ className })}
      {...props}
      aria-label={items == null ? props['aria-label'] : undefined}
      aria-labelledby={items == null ? props['aria-labelledby'] : undefined}
    >
      {items != null ? (
        <>
          <div
            role="tablist"
            aria-label={props['aria-label']}
            aria-labelledby={props['aria-labelledby']}
            data-slot="tabs-list"
            className={tabListVariants()}
            onKeyDown={selection.onKeyDown}
            onFocus={(event) => event.target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })}
          >
            {items.map((item, index) => {
              const selected = index === selectedIndex
              return (
                <button
                  key={item.value}
                  ref={(node) => selection.register(item.value, node)}
                  type="button"
                  role="tab"
                  id={`${baseId}-${index}-tab`}
                  aria-selected={selected}
                  aria-controls={selected ? `${baseId}-panel` : undefined}
                  tabIndex={item.value === selection.tabStop ? 0 : -1}
                  disabled={item.disabled}
                  data-slot="tabs-tab"
                  className={tabVariants({ selected })}
                  onClick={() => selection.setCurrent(item.value)}
                >
                  {item.icon != null ? (
                    <span data-slot="tabs-icon" className={slots.icon()}>
                      {item.icon}
                    </span>
                  ) : null}
                  {item.label}
                </button>
              )
            })}
          </div>
          {panel && (
            <div
              key={panel.value}
              role="tabpanel"
              tabIndex={panel.content == null ? undefined : 0}
              id={`${baseId}-panel`}
              aria-labelledby={`${baseId}-${selectedIndex}-tab`}
              data-slot="tabs-panel"
            >
              {panel.content}
            </div>
          )}
        </>
      ) : (
        children
      )}
    </div>
  )
}

export { Tabs, tabsVariants }
export type { TabsItem, TabsProps }
