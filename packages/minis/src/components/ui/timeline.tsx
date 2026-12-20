import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const timelineVariants = tv({
  base: "m-0 flex list-none flex-col p-0 [&>li]:relative [&>li]:ms-2 [&>li]:border-s-2 [&>li]:border-border [&>li]:ps-4 [&>li]:pb-(--minis-gap-control-md) [&>li]:before:absolute [&>li]:before:-start-2 [&>li]:before:top-1 [&>li]:before:size-icon-sm [&>li]:before:rounded-full [&>li]:before:bg-primary [&>li]:before:content-[''] [&>li:last-child]:border-s-transparent [&>li:last-child]:pb-0",
})

type TimelineProps = ComponentProps<'ol'>

function Timeline({ className, ...props }: TimelineProps) {
  return <ol data-slot="timeline" className={timelineVariants({ className })} {...props} />
}

export { Timeline, timelineVariants }
export type { TimelineProps }
