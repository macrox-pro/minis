import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useId, useRef } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { useRoving } from '../../lib/use-roving'

const tabsVariants = tv({
  base: 'flex flex-col gap-(--minis-space-2)',
})

const tabListVariants = tv({
  base: 'flex gap-(--minis-space-2) border-b border-border',
})

const tabVariants = tv({
  base: 'inline-flex items-center gap-(--minis-space-2) border-b-2 border-transparent px-(--minis-space-3) py-(--minis-space-2) text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled) [&_svg]:size-icon-sm',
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
 * End jump to the enabled ends. The selected tab renders its panel below.
 */
type TabsProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  items?: TabsItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

function Tabs({ items, value, defaultValue, onValueChange, className, children, ...props }: TabsProps) {
  const baseId = useId()
  const first = items?.[0]?.value ?? ''
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? first,
    onChange: onValueChange,
  })
  const tabRefs = useRef(new Map<string, HTMLButtonElement>())
  const slots = tabsSlotVariants()

  const roving = useRoving({
    values: items?.map((item) => item.value) ?? [],
    current,
    onSelect: (next) => {
      setCurrent(next)
      tabRefs.current.get(next)?.focus()
    },
    isDisabled: (next) => items?.find((item) => item.value === next)?.disabled ?? false,
  })

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    roving(event)
  }

  return (
    <div data-slot="tabs" className={tabsVariants({ className })} {...props}>
      {items != null ? (
        <>
          <div role="tablist" data-slot="tabs-list" className={tabListVariants()} onKeyDown={handleKeyDown}>
            {items.map((item) => {
              const selected = item.value === current
              return (
                <button
                  key={item.value}
                  ref={(node) => {
                    if (node == null) tabRefs.current.delete(item.value)
                    else tabRefs.current.set(item.value, node)
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-${item.value}-tab`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-${item.value}-panel`}
                  tabIndex={selected ? 0 : -1}
                  disabled={item.disabled}
                  data-slot="tabs-tab"
                  className={tabVariants({ selected })}
                  onClick={() => setCurrent(item.value)}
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
          {items.map((item) =>
            item.value === current ? (
              <div
                key={item.value}
                role="tabpanel"
                id={`${baseId}-${item.value}-panel`}
                aria-labelledby={`${baseId}-${item.value}-tab`}
                data-slot="tabs-panel"
              >
                {item.content}
              </div>
            ) : null,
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
