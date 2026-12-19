import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const imageVariants = tv({
  base: '',
  variants: {
    shape: {
      rectangular: '',
      rounded: 'rounded-control',
      square: 'aspect-square rounded-control',
      circular: 'aspect-square rounded-full',
    },
  },
  defaultVariants: { shape: 'rectangular' },
})

type ImageProps = ComponentProps<'img'> & VariantProps<typeof imageVariants>

function Image({ shape, className, ...props }: ImageProps) {
  return <img data-slot="image" className={imageVariants({ shape, className })} {...props} />
}

export { Image, imageVariants }
export type { ImageProps }
