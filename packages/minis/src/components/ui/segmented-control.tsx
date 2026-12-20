import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const segmentedControlVariants = tv({
  base: 'inline-flex gap-(--minis-gap-control-sm) rounded-control bg-secondary p-1 [&_[aria-pressed=true]]:bg-background [&_button]:rounded-control [&_button]:px-(--minis-padding-control-sm) [&_button]:py-1',
})

type SegmentedControlProps = ComponentProps<'div'>

function SegmentedControl({ className, ...props }: SegmentedControlProps) {
  return <div data-slot="segmented-control" className={segmentedControlVariants({ className })} {...props} />
}

export { SegmentedControl, segmentedControlVariants }
export type { SegmentedControlProps }
