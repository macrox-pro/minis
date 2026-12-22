import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Caption } from './caption'
import { Subheadline } from './subheadline'
import { Text } from './text'

const timelineRecipe = defineVariants({
  slots: {
    base: 'm-0 flex list-none flex-col p-0',
    item: 'flex gap-(--minis-gap-control-md)',
    rail: 'flex w-icon-md shrink-0 flex-col items-center',
    marker:
      'relative z-10 flex size-icon-md shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground [&_svg]:size-icon-sm',
    connector: 'w-0.5 flex-1 bg-border',
    body: 'flex min-w-0 flex-1 flex-col gap-0.5 pb-(--minis-gap-control-md)',
    time: 'text-muted-foreground',
    title: '',
    description: 'text-muted-foreground',
  },
  variants: {
    last: {
      true: { body: 'pb-0', connector: 'hidden' },
      false: {},
    },
  },
  defaultVariants: { last: false },
})

const timelineVariants = tv(timelineRecipe)

type TimelineItem = {
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
  icon?: ReactNode
  className?: string
}

type TimelineProps = ComponentProps<'ol'> & {
  items?: TimelineItem[]
}

function Timeline({ items, className, children, ...props }: TimelineProps) {
  const slots = timelineVariants()

  return (
    <ol data-slot="timeline" className={slots.base({ className })} {...props}>
      {items?.map((item, index) => {
        const last = index === items.length - 1
        const itemSlots = timelineVariants({ last })
        return (
          <li key={index} data-slot="timeline-item" className={itemSlots.item({ className: item.className })}>
            <div data-slot="timeline-rail" className={itemSlots.rail()}>
              <span data-slot="timeline-marker" className={itemSlots.marker()}>
                {item.icon}
              </span>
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
