import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Avatar } from './avatar'
import { AvatarStack } from './avatar-stack'

describe('AvatarStack', () => {
  it('collapses extra avatars into a +N overflow mark', () => {
    const { container, getByText } = render(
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
    const avatars = container.querySelectorAll('[data-slot="avatar"]')
    expect(avatars[0]).toHaveClass('size-avatar-lg', 'rounded-control')
    expect(avatars[1]).toHaveClass('size-avatar-sm', 'rounded-full')
  })
})
