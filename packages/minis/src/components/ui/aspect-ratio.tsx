import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const aspectRatioVariants = tv({
  base: 'relative w-full overflow-hidden [&_img]:size-full [&_img]:object-cover',
})

/**
 * Locks arbitrary content to a width/height ratio with a cover-fit image.
 */
type AspectRatioProps = ComponentProps<'div'> & {
  ratio?: number
}

function AspectRatio({ ratio = 1, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      className={aspectRatioVariants({ className })}
      style={{ ...style, aspectRatio: String(Number.isFinite(ratio) && ratio > 0 ? ratio : 1) }}
      {...props}
    />
  )
}

export { AspectRatio, aspectRatioVariants }
export type { AspectRatioProps }
