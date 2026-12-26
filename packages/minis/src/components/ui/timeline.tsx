import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { hasContent } from '../../lib/has-content'
import { Badge } from './badge'
import { Caption } from './caption'
import { Subheadline } from './subheadline'
import { Text } from './text'

const timelineRecipe = defineVariants({
  slots: {
    base: 'm-0 flex list-none flex-col p-0',
    item: 'flex gap-space-2',
    rail: 'relative flex w-icon-md shrink-0 flex-col items-center before:h-[0.5lh] before:w-0.5',
    marker:
      'absolute top-[0.5lh] flex -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground',
    connector: 'w-0.5 flex-1 bg-border',
    body: 'flex min-w-0 flex-1 flex-col gap-space-1 pb-space-2 [overflow-wrap:anywhere]',
    time: 'block text-muted-foreground',
    title: 'block',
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
        const hasTime = hasContent(item.time)
        const hasIcon = item.icon != null
        const itemSlots = timelineVariants({ last, icon: hasIcon })
        return (
          <li key={index} data-slot="timeline-item" className={itemSlots.item({ className: item.className })}>
            <div
              data-slot="timeline-rail"
              className={itemSlots.rail({
                className: [hasTime ? 'leading-caption-1' : 'leading-text', index > 0 && 'before:bg-border'],
              })}
            >
              <span data-slot="timeline-marker" className={itemSlots.marker()}>
                {hasIcon ? item.icon : <Badge type="dot" size="md" />}
              </span>
              {last ? null : (
                <span data-slot="timeline-connector" aria-hidden="true" className={itemSlots.connector()} />
              )}
            </div>
            <div data-slot="timeline-body" className={itemSlots.body()}>
              {hasTime ? (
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
                  <Subheadline Component="div" level="2" className={itemSlots.description()}>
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
