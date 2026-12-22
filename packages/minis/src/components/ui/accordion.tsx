import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { ChevronDownIcon } from './icons'
import { Collapse } from './collapse'
import { Subheadline } from './subheadline'

const accordionVariants = tv({
  base: 'flex w-full flex-col divide-y divide-border rounded-surface border border-border bg-surface',
})

const accordionRecipe = defineVariants({
  slots: {
    item: 'px-(--minis-space-4)',
    trigger:
      'flex w-full items-center justify-between gap-(--minis-space-2) py-(--minis-space-4) text-left text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-2) focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
    heading: 'flex min-w-0 items-center gap-(--minis-space-2)',
    icon: 'inline-flex shrink-0 [&_svg]:size-icon-md',
    chevron: 'size-icon-sm text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
    content: 'pb-(--minis-space-4)',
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

function toArray(value: string | string[] | undefined): string[] {
  if (value == null) return []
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
    value: value !== undefined ? toArray(value) : undefined,
    defaultValue: toArray(defaultValue),
    onChange: (next) => onValueChange?.(type === 'single' ? (next[0] ?? '') : next),
  })

  function toggle(itemValue: string) {
    const open = current.includes(itemValue)
    if (type === 'single') setCurrent(open ? [] : [itemValue])
    else setCurrent(open ? current.filter((entry) => entry !== itemValue) : [...current, itemValue])
  }

  return (
    <div data-slot="accordion" className={accordionVariants({ className })} {...props}>
      {items?.map((item) => {
        const expanded = current.includes(item.value)
        const triggerId = `${baseId}-${item.value}-trigger`
        const panelId = `${baseId}-${item.value}-panel`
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
              onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  toggle(item.value)
                }
              }}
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
                <Subheadline className={slots.body()}>{item.content}</Subheadline>
              </div>
            </Collapse>
          </div>
        )
      })}
      {items == null ? children : null}
    </div>
  )
}

export { Accordion, accordionVariants }
export type { AccordionItem, AccordionProps }
