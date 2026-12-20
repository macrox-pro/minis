import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const skeletonVariants = tv({
  base: 'min-h-control-md rounded-control bg-secondary text-transparent',
})

type SkeletonProps = ComponentProps<'div'>

function Skeleton({ className, ...props }: SkeletonProps) {
  return <div data-slot="skeleton" className={skeletonVariants({ className })} {...props} />
}

export { Skeleton, skeletonVariants }
export type { SkeletonProps }
