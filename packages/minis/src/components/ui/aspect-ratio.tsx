import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const aspectRatioVariants = tv({
  base: 'relative w-full overflow-hidden [&_img]:size-full [&_img]:object-cover',
})

type AspectRatioProps = ComponentProps<'div'>

function AspectRatio({ className, ...props }: AspectRatioProps) {
  return <div data-slot="aspect-ratio" className={aspectRatioVariants({ className })} {...props} />
}

export { AspectRatio, aspectRatioVariants }
export type { AspectRatioProps }
