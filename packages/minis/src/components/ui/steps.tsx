import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { Subheadline } from './subheadline'
import { Text } from './text'

const stepsRecipe = defineVariants({
  slots: {
    base: 'm-0 flex list-none flex-col p-0',
    item: 'flex gap-(--minis-gap-control-md)',
    rail: 'flex w-icon-md shrink-0 flex-col items-center',
    marker:
      'relative z-10 flex size-icon-md shrink-0 items-center justify-center rounded-full text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2) font-(weight:--minis-font-weight-2) [&_svg]:size-icon-sm',
    connector: 'w-0.5 flex-1 bg-border',
    body: 'flex min-w-0 flex-1 flex-col pb-(--minis-gap-control-md)',
    title: '',
    description: 'text-muted-foreground',
    trigger:
      'flex min-h-control-lg w-full items-start rounded-control text-left focus-visible:ring-2 focus-visible:ring-ring',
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
  return Math.min(length - 1, Math.max(0, value))
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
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
    if (mode !== 'one') return
    setCurrent(clampCurrent(next, items.length))
  }

  return (
    <ol data-slot="steps" className={slots.base({ className })} {...props}>
      {items.map((item, itemIndex) => {
        const last = itemIndex === items.length - 1
        const state =
          index < 0 ? 'waiting' : itemIndex < index ? 'finished' : itemIndex === index ? 'current' : 'waiting'
        const itemSlots = stepsVariants({ state, last })
        const openBody =
          item.description != null &&
          (mode === 'all' || ((mode === 'one' || mode === 'progress') && itemIndex === index))
        const showBody = item.description != null && (mode === 'all' || mode === 'one' || mode === 'progress')
        const triggerId = `${baseId}-${item.value}-trigger`
        const panelId = `${baseId}-${item.value}-panel`
        const finishedMark = state === 'finished' && marker === 'check'

        const title = (
          <div data-slot="steps-title">
            <Text weight="2" className={itemSlots.title()}>
              {item.title}
            </Text>
          </div>
        )

        return (
          <li
            key={item.value}
            data-slot="steps-item"
            aria-current={itemIndex === index ? 'step' : undefined}
            className={itemSlots.item()}
          >
            <div className={itemSlots.rail()}>
              <span data-slot="steps-marker" className={itemSlots.marker()}>
                {finishedMark ? <CheckIcon /> : itemIndex + 1}
              </span>
              {last ? null : <span data-slot="steps-connector" aria-hidden="true" className={itemSlots.connector()} />}
            </div>
            <div className={itemSlots.body()}>
              {mode === 'one' ? (
                <button
                  type="button"
                  id={triggerId}
                  aria-expanded={openBody}
                  aria-controls={item.description != null ? panelId : undefined}
                  className={itemSlots.trigger()}
                  onClick={() => open(itemIndex)}
                  onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      open(itemIndex)
                    }
                  }}
                >
                  {title}
                </button>
              ) : (
                title
              )}
              {showBody && mode === 'all' ? (
                <div data-slot="steps-description">
                  <Subheadline level="2" className={itemSlots.description()}>
                    {item.description}
                  </Subheadline>
                </div>
              ) : null}
              {showBody && mode !== 'all' ? (
                <div
                  id={panelId}
                  data-slot="steps-description"
                  data-state={openBody ? 'open' : 'closed'}
                  aria-hidden={!openBody}
                  inert={!openBody ? true : undefined}
                  className="minis-motion-accordion"
                >
                  <div className="min-h-0 overflow-hidden">
                    <Subheadline level="2" className={itemSlots.description()}>
                      {item.description}
                    </Subheadline>
                  </div>
                </div>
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
