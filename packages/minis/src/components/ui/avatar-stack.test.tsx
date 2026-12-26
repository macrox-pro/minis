import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Avatar } from './avatar'
import { AvatarStack, avatarStackVariants } from './avatar-stack'

describe('AvatarStack', () => {
  it('renders overlapping avatars with data-slot avatar-stack, className, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <AvatarStack ref={ref} id="x" className="text-muted-foreground">
        <Avatar fallback="AG" />
        <Avatar fallback="MK" />
      </AvatarStack>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'avatar-stack')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(avatarStackVariants({ className: 'text-muted-foreground' }))
    expect(el.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2)
    expect(el.querySelectorAll('[data-slot="avatar-stack-item"]')).toHaveLength(2)
    expect(ref.current).toBe(el)
  })

  it('collapses extra avatars into a +N overflow mark', () => {
    const { getByText, container } = render(
      <AvatarStack max={2}>
        <Avatar fallback="AG" />
        <Avatar fallback="MK" />
        <Avatar fallback="LS" />
        <Avatar fallback="NP" />
      </AvatarStack>,
    )
    expect(container.querySelectorAll('[data-slot="avatar"]')).toHaveLength(3)
    expect(getByText('+2')).toBeInTheDocument()
  })
  it('passes size and shape to avatars unless a child overrides them', () => {
    const { container } = render(
      <AvatarStack size="lg" shape="square">
        <Avatar />
        <Avatar size="sm" shape="circle" />
      </AvatarStack>,
    )
    const avatars = container.querySelectorAll('[data-slot=avatar]')
    expect(avatars[0]).toHaveClass('size-avatar-lg', 'rounded-control')
    expect(avatars[1]).toHaveClass('size-avatar-sm', 'rounded-full')
  })
})
