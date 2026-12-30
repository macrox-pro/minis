import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Timeline } from './timeline'

describe('Timeline', () => {
  it('omits empty timestamps while rendering numeric zero', () => {
    const { container, rerender } = render(<Timeline items={[{ title: 'Start', time: [false, null] }]} />)
    expect(container.querySelector('[data-slot="timeline-time"]')).toBeNull()

    rerender(<Timeline items={[{ title: 'Start', time: 0 }]} />)
    expect(container.querySelector('[data-slot="timeline-time"]')).toHaveTextContent('0')
  })
})
