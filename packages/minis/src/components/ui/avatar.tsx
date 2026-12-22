import type { ComponentProps, ReactNode } from 'react'
import { useState } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const avatarVariants = tv({
  base: 'inline-flex items-center justify-center overflow-hidden bg-secondary text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) font-(weight:--minis-font-weight-2) text-foreground',
  variants: {
    size: {
      sm: 'size-avatar-sm',
      md: 'size-avatar-md',
      lg: 'size-avatar-lg',
    },
    shape: {
      circle: 'rounded-full',
      square: 'rounded-control',
    },
  },
  defaultVariants: { size: 'md', shape: 'circle' },
})

const avatarRecipe = defineVariants({
  slots: {
    image: 'size-full object-cover',
  },
})

const avatarSlotVariants = tv(avatarRecipe)

/**
 * A circular identity image with initials or an icon fallback.
 */
type AvatarProps = ComponentProps<'span'> &
  VariantProps<typeof avatarVariants> & {
    src?: string
    alt?: string
    fallback?: ReactNode
  }

function Avatar({ size, shape, src, alt, fallback, className, children, ...props }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const showImage = src != null && src !== '' && !failed
  const slots = avatarSlotVariants()

  return (
    <span data-slot="avatar" className={avatarVariants({ size, shape, className })} {...props}>
      {showImage ? (
        <img
          data-slot="avatar-image"
          src={src}
          alt={alt ?? ''}
          className={slots.image()}
          onError={() => setFailed(true)}
        />
      ) : (
        <span data-slot="avatar-fallback">{fallback ?? children}</span>
      )}
    </span>
  )
}

export { Avatar, avatarVariants }
export type { AvatarProps }
