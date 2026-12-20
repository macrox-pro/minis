import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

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

type SliderProps = Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof sliderVariants>

function Slider({ size, className, ...props }: SliderProps) {
  return <input type="range" data-slot="slider" className={sliderVariants({ size, className })} {...props} />
}

export { Slider, sliderVariants }
export type { SliderProps }
