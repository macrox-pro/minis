import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Title } from './title'

describe('Title', () => {
  it('maps level to heading tags and lets Component override the level tag', () => {
    const { container, rerender } = render(<Title>Default</Title>)
    expect(container.firstElementChild?.tagName).toBe('H3')
    expect(container.firstElementChild).toHaveAttribute('data-slot', 'title')

    for (const [level, tag] of [
      ['1', 'H2'],
      ['2', 'H3'],
      ['3', 'H4'],
    ] as const) {
      rerender(<Title level={level}>Heading</Title>)
      expect(container.firstElementChild?.tagName).toBe(tag)
    }

    rerender(
      <Title level="1" Component="div">
        Override
      </Title>,
    )
    expect(container.firstElementChild?.tagName).toBe('DIV')
    expect(container.firstElementChild).toHaveAttribute('data-slot', 'title')
  })
})
