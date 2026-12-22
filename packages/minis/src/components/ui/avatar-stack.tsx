import type { ComponentProps, CSSProperties, ReactElement } from 'react'
import { Children, cloneElement, isValidElement } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { Avatar } from './avatar'
import type { AvatarProps } from './avatar'

const avatarStackVariants = tv({
  base: 'flex items-center',
  variants: {
    size: {
      sm: '[&>*:not(:first-child)]:-ml-[calc(var(--minis-size-avatar-sm)/5)]',
      md: '[&>*:not(:first-child)]:-ml-[calc(var(--minis-size-avatar-md)/5)]',
      lg: '[&>*:not(:first-child)]:-ml-[calc(var(--minis-size-avatar-lg)/5)]',
    },
  },
  defaultVariants: { size: 'md' },
})

const avatarStackItemVariants = tv({
  base: 'relative inline-flex ring-2 ring-background',
  variants: {
    shape: {
      circle: 'rounded-full',
      square: 'rounded-control',
    },
  },
  defaultVariants: { shape: 'circle' },
})

/**
 * Overlaps Avatar children in a row; `max` caps the visible count and adds a `+N` Avatar.
 */
type AvatarStackProps = ComponentProps<'div'> &
  VariantProps<typeof avatarStackVariants> & {
    max?: number
    shape?: AvatarProps['shape']
  }

function AvatarStack({ size = 'md', shape = 'circle', max, className, children, ...props }: AvatarStackProps) {
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<AvatarProps>[]
  const limit = max != null && max > 0 ? max : items.length
  const visible = items.slice(0, limit)
  const overflow = items.length - visible.length

  function stackItem(avatar: ReactElement<AvatarProps>, index: number, itemShape: AvatarProps['shape']) {
    return (
      <span
        key={avatar.key ?? index}
        data-slot="avatar-stack-item"
        className={avatarStackItemVariants({ shape: itemShape ?? shape })}
        style={{ zIndex: index + 1 } satisfies CSSProperties}
      >
        {avatar}
      </span>
    )
  }

  return (
    <div data-slot="avatar-stack" className={cn(avatarStackVariants({ size, className }))} {...props}>
      {visible.map((child, index) =>
        stackItem(
          cloneElement(child, {
            size: child.props.size ?? size,
            shape: child.props.shape ?? shape,
          }),
          index,
          child.props.shape ?? shape,
        ),
      )}
      {overflow > 0
        ? stackItem(<Avatar size={size} shape={shape} fallback={`+${overflow}`} />, visible.length, shape)
        : null}
    </div>
  )
}

export { AvatarStack, avatarStackVariants }
export type { AvatarStackProps }
