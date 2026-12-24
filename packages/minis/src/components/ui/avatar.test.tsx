import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Avatar, avatarVariants } from './avatar'

describe('Avatar', () => {
  it('renders span with data-slot avatar, className, native props, and ref', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Avatar ref={ref} id="x" className="text-muted-foreground">
        AG
      </Avatar>,
    )
    const el = container.firstElementChild as HTMLSpanElement
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'avatar')
    expect(el).toHaveTextContent('AG')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(avatarVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Avatar>AG</Avatar>)
    expect((def.firstElementChild as HTMLElement).className).toBe(avatarVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Avatar size={size}>AG</Avatar>)
      expect((container.firstElementChild as HTMLElement).className).toBe(avatarVariants({ size }))
    }
  })

  it('shape defaults to circle and square applies rounded-control', () => {
    const { container: def } = render(<Avatar>AG</Avatar>)
    expect((def.firstElementChild as HTMLElement).className).toBe(avatarVariants({ shape: 'circle' }))
    const { container: square } = render(<Avatar shape="square">AG</Avatar>)
    expect((square.firstElementChild as HTMLElement).className).toBe(avatarVariants({ shape: 'square' }))
  })

  it('renders an image and falls back when the source is missing', () => {
    const { container, rerender } = render(<Avatar src="https://example.com/a.png" alt="Ada" fallback="AD" />)
    expect(container.querySelector('[data-slot="avatar-image"]')).toHaveAttribute('alt', 'Ada')
    rerender(<Avatar fallback="AD" />)
    expect(container.querySelector('[data-slot="avatar-fallback"]')).toHaveTextContent('AD')
  })

  it('shows the image again when src changes after a failure', () => {
    const { container, rerender } = render(<Avatar src="https://example.com/broken.png" alt="Ada" fallback="AD" />)
    fireEvent.error(container.querySelector('[data-slot="avatar-image"]') as HTMLImageElement)
    expect(container.querySelector('[data-slot="avatar-fallback"]')).toHaveTextContent('AD')

    rerender(<Avatar src="https://example.com/works.png" alt="Ada" fallback="AD" />)

    expect(container.querySelector('[data-slot="avatar-image"]')).toHaveAttribute(
      'src',
      'https://example.com/works.png',
    )
  })
})
