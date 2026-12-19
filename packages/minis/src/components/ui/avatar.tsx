import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const avatarVariants = tv({
  base: '',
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
