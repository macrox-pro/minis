import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { iconSize } from './adornment'

const sliderVariants = tv({
  base: 'w-full text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) accent-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'h-control-sm',
      md: 'h-control-md',
      lg: 'h-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

type SliderProps = Omit<ComponentProps<'input'>, 'size'> &
  VariantProps<typeof sliderVariants> & {
    before?: ReactNode
    after?: ReactNode
  }

function Slider({ size, className, before, after, ...props }: SliderProps) {
  const field = <input type="range" data-slot="slider" className={sliderVariants({ size, className })} {...props} />

  if (before == null && after == null) return field

  const step = size ?? 'md'

  return (
    <span data-slot="slider-field" className="flex w-full items-center gap-(--minis-gap-control-md)">
      {before != null ? (
        <span data-slot="slider-before" className={`shrink-0 text-muted-foreground ${iconSize[step]}`}>
          {before}
        </span>
      ) : null}
      {field}
      {after != null ? (
        <span data-slot="slider-after" className={`shrink-0 text-muted-foreground ${iconSize[step]}`}>
          {after}
        </span>
      ) : null}
    </span>
  )
}

export { Slider, sliderVariants }
export type { SliderProps }
