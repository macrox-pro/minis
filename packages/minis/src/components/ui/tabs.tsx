import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useId } from 'react'

import { tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'

const tabsVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-md)',
})

const tabListVariants = tv({
  base: 'flex gap-(--minis-gap-control-sm) border-b border-border',
})

const tabVariants = tv({
  base: 'inline-flex items-center gap-(--minis-gap-control-sm) border-b-2 border-transparent px-(--minis-padding-control-sm) py-2 text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled) [&_svg]:size-icon-sm',
  variants: {
    selected: {
      true: 'border-primary text-foreground',
      false: '',
    },
  },
  defaultVariants: { selected: false },
})

type TabsItem = {
  value: string
  label: ReactNode
  icon?: ReactNode
  content?: ReactNode
  disabled?: boolean
}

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
    <div data-slot="tabs" className={tabsVariants({ className })} {...props}>
      {items != null ? (
        <>
          <div
            role="tablist"
            data-slot="tabs-list"
            className={tabListVariants()}
            onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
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
            {items.map((item) => {
              const selected = item.value === current
              return (
                <button
                  key={item.value}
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
                    <span data-slot="tabs-icon" className="inline-flex shrink-0">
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
