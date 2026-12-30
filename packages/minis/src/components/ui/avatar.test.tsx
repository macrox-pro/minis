import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Avatar } from './avatar'

describe('Avatar', () => {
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
