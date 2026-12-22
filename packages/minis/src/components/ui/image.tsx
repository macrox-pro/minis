import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const imageVariants = tv({
  base: 'max-w-full',
  variants: {
    shape: {
      rectangular: '',
      rounded: 'rounded-control',
      square: 'aspect-square rounded-control',
      circular: 'aspect-square rounded-full',
    },
    fit: {
      cover: 'object-cover',
      contain: 'object-contain',
    },
  },
  defaultVariants: { shape: 'rectangular' },
})

/**
 * A locked image shape: rectangular, rounded, square, or circle with cover fit.
 */
type ImageProps = ComponentProps<'img'> & VariantProps<typeof imageVariants>

function Image({ shape, fit, className, ...props }: ImageProps) {
  return <img data-slot="image" className={imageVariants({ shape, fit, className })} {...props} />
}

export { Image, imageVariants }
export type { ImageProps }
