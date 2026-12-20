import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const skeletonVariants = tv({
  base: 'min-h-control-md animate-pulse rounded-control bg-secondary text-transparent',
})

type SkeletonProps = ComponentProps<'div'>

function Skeleton({ className, ...props }: SkeletonProps) {
  return <div aria-hidden="true" data-slot="skeleton" className={skeletonVariants({ className })} {...props} />
}

export { Skeleton, skeletonVariants }
export type { SkeletonProps }
