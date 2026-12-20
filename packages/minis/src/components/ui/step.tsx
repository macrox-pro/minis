import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const stepVariants = tv({
  base: 'flex w-full items-center gap-(--minis-gap-control-sm)',
})

const stepItemVariants = tv({
  base: 'h-1 min-w-1 flex-1 rounded-full bg-secondary',
  variants: {
    active: {
      true: 'bg-primary',
      false: 'bg-secondary',
    },
  },
  defaultVariants: { active: false },
})

type StepProps = ComponentProps<'div'> & {
  count: number
  progress: number
}

function Step({ count, progress, className, ...props }: StepProps) {
  const total = Math.max(0, count)
  const current = Math.min(total, Math.max(0, progress))

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={current}
      data-slot="step"
      className={stepVariants({ className })}
      {...props}
    >
      {Array.from({ length: total }, (_, index) => (
        <span key={index} data-slot="step-item" className={stepItemVariants({ active: index < current })} />
      ))}
    </div>
  )
}

export { Step, stepVariants }
export type { StepProps }
