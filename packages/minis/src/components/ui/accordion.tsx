import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { ChevronDownIcon } from './icons'
import { Collapse } from './collapse'
import { Subheadline } from './subheadline'
import { Surface } from './surface'

const accordionVariants = tv({
  base: 'flex w-full flex-col divide-y divide-border rounded-surface border border-border bg-surface',
})

const accordionRecipe = defineVariants({
  slots: {
    item: 'px-space-4',
    trigger:
      'flex w-full items-center justify-between gap-space-2 py-space-4 text-left text-size-body leading-text font-weight-2 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-disabled',
    heading: 'flex min-w-0 items-center gap-space-2',
    icon: 'inline-flex shrink-0 [&_svg]:size-icon-md',
    chevron: 'size-icon-sm text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
    content: 'pb-space-4',
    body: 'text-muted-foreground',
  },
  variants: {
    expanded: {
      true: { chevron: 'rotate-180' },
      false: {},
    },
  },
  defaultVariants: { expanded: false },
})

const accordionSlotVariants = tv(accordionRecipe)

type AccordionItem = {
  /** Use a nonempty key in single mode. An empty string indicates a closed accordion. */
  value: string
  title: ReactNode
  icon?: ReactNode
  content: ReactNode
  disabled?: boolean
}

/**
 * A collapsible set of items; single or multiple expansion through onValueChange.
 */
type AccordionProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  items?: AccordionItem[]
  type?: 'single' | 'multiple'
  value?: string | string[]
  defaultValue?: string | string[]
  onValueChange?: (value: string | string[]) => void
}

function toArray(value: string | string[] | undefined, type: AccordionProps['type']): string[] {
  if (value == null || (type === 'single' && value === '')) return []
  return Array.isArray(value) ? value : [value]
}

function Accordion({
  items,
  type = 'single',
  value,
  defaultValue,
  onValueChange,
  className,
  children,
  ...props
}: AccordionProps) {
  const baseId = useId()
  const [current, setCurrent] = useControllableState<string[]>({
    value: value !== undefined ? toArray(value, type) : undefined,
    defaultValue: toArray(defaultValue, type),
    onChange: (next) => onValueChange?.(type === 'single' ? (next[0] ?? '') : next),
  })

  const expandedValues = new Set(current)

  function toggle(itemValue: string) {
    setCurrent((previous) => {
      const open = previous.includes(itemValue)
      if (type === 'single') return open ? [] : [itemValue]
      return open ? previous.filter((entry) => entry !== itemValue) : [...previous, itemValue]
    })
  }

  // data-slot reaches props only through spreads, so its presence is read off
  // the runtime object: explicit undefined and null must keep omitting the
  // attribute, as they did on the native div.
  const slotProps = props as AccordionProps & { 'data-slot'?: string | null }
  const slot = 'data-slot' in slotProps ? (slotProps['data-slot'] ?? null) : 'accordion'

  return (
    <Surface {...slotProps} data-slot={slot} className={accordionVariants({ className })}>
      {items?.map((item, index) => {
        const expanded = expandedValues.has(item.value)
        const triggerId = `${baseId}-${index}-trigger`
        const panelId = `${baseId}-${index}-panel`
        const slots = accordionSlotVariants({ expanded })
        return (
          <div key={item.value} data-slot="accordion-item" className={slots.item()}>
            <button
              type="button"
              id={triggerId}
              data-slot="accordion-trigger"
              aria-expanded={expanded}
              aria-controls={panelId}
              disabled={item.disabled}
              className={slots.trigger()}
              onClick={() => toggle(item.value)}
            >
              <span className={slots.heading()}>
                {item.icon != null ? (
                  <span data-slot="accordion-icon" className={slots.icon()}>
                    {item.icon}
                  </span>
                ) : null}
                {item.title}
              </span>
              <ChevronDownIcon className={slots.chevron()} />
            </button>
            <Collapse id={panelId} slot="accordion-content" role="region" labelledBy={triggerId} open={expanded}>
              <div className={slots.content()}>
                <Subheadline Component="div" className={slots.body()}>
                  {item.content}
                </Subheadline>
              </div>
            </Collapse>
          </div>
        )
      })}
      {items == null ? children : null}
    </Surface>
  )
}

export { Accordion, accordionVariants }
export type { AccordionItem, AccordionProps }
