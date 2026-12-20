import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useId } from 'react'

import { tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'

const accordionVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-sm) rounded-surface border border-border p-(--minis-padding-control-md)',
})

type AccordionItem = {
  value: string
  title: ReactNode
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
          <div key={item.value} data-slot="accordion-item">
            <button
              type="button"
              id={triggerId}
              data-slot="accordion-trigger"
              aria-expanded={expanded}
              aria-controls={panelId}
              disabled={item.disabled}
              className="flex w-full items-center justify-between rounded-control py-(--minis-padding-control-sm) text-left text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-2) focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)"
              onClick={() => toggle(item.value)}
              onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  toggle(item.value)
                }
              }}
            >
              {item.title}
            </button>
            {expanded ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                data-slot="accordion-content"
                className="pb-(--minis-padding-control-sm) text-(length:--minis-font-size-text) leading-(--minis-line-height-text)"
              >
                {item.content}
              </div>
            ) : null}
          </div>
        )
      })}
      {items == null ? children : null}
    </div>
  )
}

export { Accordion, accordionVariants }
export type { AccordionItem, AccordionProps }
