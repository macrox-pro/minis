import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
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

type AvatarProps = ComponentProps<'span'> & VariantProps<typeof avatarVariants>

function Avatar({ size, shape, className, ...props }: AvatarProps) {
  return <span data-slot="avatar" className={avatarVariants({ size, shape, className })} {...props} />
}

export { Avatar, avatarVariants }
export type { AvatarProps }
