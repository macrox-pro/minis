import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'

const timelineVariants = tv({
  base: "m-0 flex list-none flex-col p-0 [&>li]:relative [&>li]:ms-2 [&>li]:border-s-2 [&>li]:border-border [&>li]:ps-4 [&>li]:pb-(--minis-gap-control-md) [&>li]:before:absolute [&>li]:before:-start-2 [&>li]:before:top-1 [&>li]:before:size-icon-sm [&>li]:before:rounded-full [&>li]:before:bg-primary [&>li]:before:content-[''] [&>li:last-child]:border-s-transparent [&>li:last-child]:pb-0",
})

type TimelineItem = {
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
}

type TimelineProps = ComponentProps<'ol'> & {
  items?: TimelineItem[]
}

function Timeline({ items, className, children, ...props }: TimelineProps) {
  return (
    <ol data-slot="timeline" className={timelineVariants({ className })} {...props}>
      {items?.map((item, index) => (
        <li key={index} data-slot="timeline-item">
          {item.time != null ? (
            <div
              data-slot="timeline-time"
              className="text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) text-muted-foreground"
            >
              {item.time}
            </div>
          ) : null}
          <div data-slot="timeline-title">{item.title}</div>
          {item.description != null ? (
            <div
              data-slot="timeline-description"
              className="text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2) text-muted-foreground"
            >
              {item.description}
            </div>
          ) : null}
        </li>
      ))}
      {items == null ? children : null}
    </ol>
  )
}

export { Timeline, timelineVariants }
export type { TimelineItem, TimelineProps }
