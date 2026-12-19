import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const segmentedControlVariants = tv({
  base: '',
})

type SegmentedControlProps = ComponentProps<'div'>

function SegmentedControl({ className, ...props }: SegmentedControlProps) {
  return <div data-slot="segmented-control" className={segmentedControlVariants({ className })} {...props} />
}

export { SegmentedControl, segmentedControlVariants }
export type { SegmentedControlProps }
