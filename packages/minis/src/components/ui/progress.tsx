import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const progressVariants = tv({
  base: 'relative h-1 w-full overflow-hidden rounded-full bg-secondary',
})

type ProgressProps = Omit<ComponentProps<'div'>, 'children'> & {
  value?: number
  max?: number
}

function Progress({ value = 0, max = 100, className, ...props }: ProgressProps) {
  const safeMax = max > 0 ? max : 100
  const clamped = Math.min(safeMax, Math.max(0, value))
  const percent = (clamped / safeMax) * 100

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      data-slot="progress"
      className={progressVariants({ className })}
      {...props}
    >
      <div
        data-slot="progress-fill"
        className="minis-motion-progress h-full rounded-full bg-primary"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

export { Progress, progressVariants }
export type { ProgressProps }
