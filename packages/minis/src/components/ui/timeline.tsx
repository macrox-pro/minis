import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Badge } from './badge'
import { Caption } from './caption'
import { Subheadline } from './subheadline'
import { Text } from './text'

const timelineRecipe = defineVariants({
  slots: {
    base: 'm-0 flex list-none flex-col p-0',
    item: 'flex gap-(--minis-space-2)',
    rail: 'flex w-icon-md shrink-0 flex-col items-center',
    marker: 'relative z-10 flex shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground',
    connector: 'w-0.5 flex-1 bg-border',
    body: 'flex min-w-0 flex-1 flex-col gap-(--minis-space-1) pb-(--minis-space-2)',
    time: 'text-muted-foreground',
    title: '',
    description: 'text-muted-foreground',
  },
  variants: {
    last: {
      true: { body: 'pb-0', connector: 'hidden' },
      false: {},
    },
    icon: {
      true: { marker: 'size-icon-md [&_svg]:size-icon-sm' },
      false: { marker: 'size-2' },
    },
  },
  defaultVariants: { last: false, icon: false },
})

const timelineVariants = tv(timelineRecipe)

type TimelineItem = {
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
  icon?: ReactNode
  className?: string
}

/**
 * A vertical event rail with markers, connectors, and optional timestamps.
 */
type TimelineProps = ComponentProps<'ol'> & {
  items?: TimelineItem[]
}

function Timeline({ items, className, children, ...props }: TimelineProps) {
  const slots = timelineVariants()

  return (
    <ol data-slot="timeline" className={slots.base({ className })} {...props}>
      {items?.map((item, index) => {
        const last = index === items.length - 1
        const hasIcon = item.icon != null
        const itemSlots = timelineVariants({ last, icon: hasIcon })
        return (
          <li key={index} data-slot="timeline-item" className={itemSlots.item({ className: item.className })}>
            <div data-slot="timeline-rail" className={itemSlots.rail()}>
              {hasIcon ? (
                <span data-slot="timeline-marker" className={itemSlots.marker()}>
                  {item.icon}
                </span>
              ) : (
                <span data-slot="timeline-marker" className={itemSlots.marker()}>
                  <Badge type="dot" size="md" />
                </span>
              )}
              {last ? null : (
                <span data-slot="timeline-connector" aria-hidden="true" className={itemSlots.connector()} />
              )}
            </div>
            <div data-slot="timeline-body" className={itemSlots.body()}>
              {item.time != null ? (
                <div data-slot="timeline-time">
                  <Caption className={itemSlots.time()}>{item.time}</Caption>
                </div>
              ) : null}
              <div data-slot="timeline-title">
                <Text weight="2" className={itemSlots.title()}>
                  {item.title}
                </Text>
              </div>
              {item.description != null ? (
                <div data-slot="timeline-description">
                  <Subheadline level="2" className={itemSlots.description()}>
                    {item.description}
                  </Subheadline>
                </div>
              ) : null}
            </div>
          </li>
        )
      })}
      {items == null ? children : null}
    </ol>
  )
}

export { Timeline, timelineVariants }
export type { TimelineItem, TimelineProps }
