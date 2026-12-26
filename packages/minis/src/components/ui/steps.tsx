import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { CheckIcon } from './icons'
import { Collapse } from './collapse'
import { Subheadline } from './subheadline'
import { Text } from './text'

const stepsRecipe = defineVariants({
  slots: {
    base: 'm-0 flex list-none flex-col p-0',
    item: 'flex gap-space-2',
    rail: 'relative flex w-icon-md shrink-0 flex-col items-center leading-text before:h-[0.5lh] before:w-0.5',
    marker:
      'absolute top-[0.5lh] z-10 flex size-icon-md -translate-y-1/2 items-center justify-center rounded-full text-size-caption-2 leading-text font-weight-2 [&_svg]:size-icon-sm',
    connector: 'w-0.5 flex-1 bg-border',
    body: 'flex min-w-0 flex-1 flex-col pb-space-2 [overflow-wrap:anywhere]',
    heading: 'block min-w-0',
    title: 'block',
    description: 'text-muted-foreground',
    trigger: 'flex w-full items-start rounded-control text-left focus-visible:ring-2 focus-visible:ring-ring',
  },
  variants: {
    state: {
      finished: { marker: 'bg-primary text-primary-foreground', title: 'text-foreground' },
      current: { marker: 'bg-primary text-primary-foreground', title: 'text-foreground' },
      waiting: { marker: 'border border-border bg-background text-muted-foreground', title: 'text-muted-foreground' },
    },
    last: {
      true: { body: 'pb-0', connector: 'hidden' },
      false: {},
    },
  },
  defaultVariants: { state: 'waiting', last: false },
})

const stepsVariants = tv(stepsRecipe)

type StepsItem = {
  value: string
  title: ReactNode
  description?: ReactNode
}

/**
 * A numbered or checked stage rail; mode controls which descriptions stay open.
 */
type StepsProps = Omit<ComponentProps<'ol'>, 'defaultValue' | 'onChange'> & {
  items: StepsItem[]
  mode?: 'all' | 'one' | 'progress'
  current?: number
  defaultCurrent?: number
  onCurrentChange?: (current: number) => void
  marker?: 'number' | 'check'
}

function clampCurrent(value: number, length: number) {
  if (length <= 0) return 0
  return Math.min(length - 1, Math.max(0, Number.isFinite(value) ? Math.trunc(value) : 0))
}

function Steps({
  items,
  mode = 'all',
  current,
  defaultCurrent = 0,
  onCurrentChange,
  marker = 'number',
  className,
  children: _children,
  ...props
}: StepsProps) {
  const baseId = useId()
  const [rawCurrent, setCurrent] = useControllableState({
    value: current !== undefined ? clampCurrent(current, items.length) : undefined,
    defaultValue: clampCurrent(defaultCurrent, items.length),
    onChange: onCurrentChange,
  })
  const index = items.length === 0 ? -1 : clampCurrent(rawCurrent, items.length)
  const slots = stepsVariants()

  function open(next: number) {
    if (next !== index) setCurrent(next)
  }

  return (
    <ol data-slot="steps" className={slots.base({ className })} {...props}>
      {items.map((item, itemIndex) => {
        const last = itemIndex === items.length - 1
        const state = itemIndex < index ? 'finished' : itemIndex === index ? 'current' : 'waiting'
        const itemSlots = stepsVariants({ state, last })
        const showBody = item.description != null
        const openBody = showBody && (mode === 'all' || itemIndex === index)
        const triggerId = `${baseId}-${itemIndex}-trigger`
        const panelId = `${baseId}-${itemIndex}-panel`
        const finishedMark = state === 'finished' && marker === 'check'

        const title = (
          <span data-slot="steps-title" className={itemSlots.heading()}>
            <Text weight="2" className={itemSlots.title()}>
              {item.title}
            </Text>
          </span>
        )

        return (
          <li
            key={item.value}
            data-slot="steps-item"
            aria-current={itemIndex === index ? 'step' : undefined}
            className={itemSlots.item()}
          >
            <div data-slot="steps-rail" className={itemSlots.rail({ className: itemIndex > 0 && 'before:bg-border' })}>
              <span data-slot="steps-marker" className={itemSlots.marker()}>
                {finishedMark ? <CheckIcon /> : itemIndex + 1}
              </span>
              {last ? null : <span data-slot="steps-connector" aria-hidden="true" className={itemSlots.connector()} />}
            </div>
            <div data-slot="steps-body" className={itemSlots.body()}>
              {mode === 'one' ? (
                <button
                  type="button"
                  id={triggerId}
                  aria-expanded={showBody ? openBody : undefined}
                  aria-controls={showBody ? panelId : undefined}
                  className={itemSlots.trigger()}
                  onClick={() => open(itemIndex)}
                >
                  {title}
                </button>
              ) : (
                title
              )}
              {showBody && mode === 'all' ? (
                <div data-slot="steps-description">
                  <Subheadline Component="div" level="2" className={itemSlots.description()}>
                    {item.description}
                  </Subheadline>
                </div>
              ) : null}
              {showBody && mode !== 'all' ? (
                <Collapse id={panelId} slot="steps-description" open={openBody}>
                  <Subheadline Component="div" level="2" className={itemSlots.description()}>
                    {item.description}
                  </Subheadline>
                </Collapse>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { Steps, stepsVariants }
export type { StepsItem, StepsProps }
