import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AspectRatio } from './aspect-ratio'

describe('AspectRatio', () => {
  it.each([0, -1, NaN, Infinity])('falls back to square for invalid ratio %s', (ratio) => {
    const { container } = render(<AspectRatio ratio={ratio} />)
    expect((container.firstElementChild as HTMLElement).style.aspectRatio).toBe('1 / 1')
  })

  it('applies the ratio to the box', () => {
    const { container } = render(<AspectRatio ratio={16 / 9}>Media</AspectRatio>)
    expect((container.firstElementChild as HTMLElement).style.aspectRatio).toMatch(/1\.777/)
  })
})
