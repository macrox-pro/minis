import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const skeletonVariants = tv({
  base: 'minis-motion-skeleton min-h-control-md rounded-control bg-secondary text-transparent',
})

/**
 * A pulse placeholder for loading content blocks.
 */
type SkeletonProps = ComponentProps<'div'>

function Skeleton({ className, ...props }: SkeletonProps) {
  return <div aria-hidden="true" data-slot="skeleton" className={skeletonVariants({ className })} {...props} />
}

export { Skeleton, skeletonVariants }
export type { SkeletonProps }
