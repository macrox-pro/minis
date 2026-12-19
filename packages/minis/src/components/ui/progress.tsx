import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const progressVariants = tv({
  base: '',
})

type ProgressProps = ComponentProps<'progress'>

function Progress({ className, ...props }: ProgressProps) {
  return <progress data-slot="progress" className={progressVariants({ className })} {...props} />
}

export { Progress, progressVariants }
export type { ProgressProps }
