import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useId } from 'react'

import { cn, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { Subheadline } from './subheadline'

const accordionVariants = tv({
  base: 'flex w-full flex-col divide-y divide-border rounded-surface border border-border bg-surface',
})

type AccordionItem = {
  value: string
  title: ReactNode
  icon?: ReactNode
  content: ReactNode
  disabled?: boolean
}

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
        return (
          <div key={item.value} data-slot="accordion-item" className="px-(--minis-padding-control-md)">
            <button
              type="button"
              id={triggerId}
              data-slot="accordion-trigger"
              aria-expanded={expanded}
              aria-controls={panelId}
              disabled={item.disabled}
              className="flex w-full items-center justify-between gap-(--minis-gap-control-sm) py-(--minis-padding-control-md) text-left text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-2) focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)"
              onClick={() => toggle(item.value)}
              onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  toggle(item.value)
                }
              }}
            >
              <span className="flex min-w-0 items-center gap-(--minis-gap-control-sm)">
                {item.icon != null ? (
                  <span data-slot="accordion-icon" className="inline-flex shrink-0 [&_svg]:size-icon-md">
                    {item.icon}
                  </span>
                ) : null}
                {item.title}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className={cn(
                  'size-icon-sm shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
                  expanded && 'rotate-180',
                )}
              >
                <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!expanded}
              inert={!expanded ? true : undefined}
              data-slot="accordion-content"
              data-state={expanded ? 'open' : 'closed'}
              className="minis-motion-accordion"
            >
              <div className="min-h-0 overflow-hidden">
                <div className="pb-(--minis-padding-control-md)">
                  <Subheadline className="text-muted-foreground">{item.content}</Subheadline>
                </div>
              </div>
            </div>
          </div>
        )
      })}
      {items == null ? children : null}
    </div>
  )
}

export { Accordion, accordionVariants }
export type { AccordionItem, AccordionProps }
