import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const progressVariants = tv({
  base: 'h-control-sm w-full accent-primary',
})

type ProgressProps = ComponentProps<'progress'>

function Progress({ className, ...props }: ProgressProps) {
  return <progress data-slot="progress" className={progressVariants({ className })} {...props} />
}

export { Progress, progressVariants }
export type { ProgressProps }
